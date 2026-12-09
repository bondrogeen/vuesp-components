<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';

import type { IVListObjectReturnData } from '@/types';
import type { IBlockConfig, IBlockField, IBlockMetric, IBlockResolvedMetric, IMetricStyle, TBlockMetricGroup } from '@/components/block/data/types';

import BlockFieldCard from '@/components/block/data/BlockFieldCard.vue';
import BlockMetricStyleDialog from '@/components/block/data/BlockMetricStyleDialog.vue';
import { getFieldBinding, setFieldBinding } from '@/components/block/data/bindings';
import { resolveBlockBindings } from '@/components/block/data/resolver';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';
import VFunc from '@/components/ui/func/VFunc.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VListObject from '@/components/ui/list/VListObject.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';

import { useWidgetI18n } from '../composables/useWidgetI18n';
import type { IWidgetField, IWidgetFieldGroup } from '../types';
import type { IWidgetSettingsComponentEmits, IWidgetSettingsProps } from './types';

const {
  definition,
  config,
  context,
  t,
  locale = 'en',
} = defineProps<IWidgetSettingsProps>();

const emit = defineEmits<IWidgetSettingsComponentEmits>();

const translate = useWidgetI18n(t, locale);

const clone = (value: IBlockConfig): IBlockConfig => {
  const next = JSON.parse(JSON.stringify(value)) as IBlockConfig;
  next.metrics = { ...(next.metrics ?? {}) };

  for (const [group, list] of Object.entries(definition.metrics ?? {})) {
    if (!next.metrics[group as TBlockMetricGroup]) {
      next.metrics[group as TBlockMetricGroup] = JSON.parse(JSON.stringify(list)) as IBlockMetric[];
    }
  }

  return next;
};

const draft = ref<IBlockConfig>(clone(config));
const pickerKey = ref<string | null>(null);
const styleMetric = ref<IBlockMetric | null>(null);

const resolved = computed(() => resolveBlockBindings(definition, draft.value, context));

const metricGroups = computed(() => Object.keys(definition.metrics ?? {}) as TBlockMetricGroup[]);
const metricGroup = computed<TBlockMetricGroup | undefined>(() => metricGroups.value[0]);

const metrics = computed<IBlockMetric[]>(() =>
  metricGroup.value ? draft.value.metrics?.[metricGroup.value] ?? [] : [],
);

const resolvedMetrics = computed<IBlockResolvedMetric[]>(() => {
  if (!metricGroup.value) return [];

  const groups = resolved.value.metrics as Record<string, IBlockResolvedMetric[]> | undefined;

  return groups?.[metricGroup.value] ?? [];
});

const groups = computed<IWidgetFieldGroup[]>(() => {
  const ids = new Set(definition.fields.map((field) => field.group ?? 'general'));
  const defined = definition.groups ?? [];
  const result = defined.filter((group) => ids.has(group.id));

  for (const id of ids) {
    if (!result.some((group) => group.id === id)) {
      result.push({ id, labelKey: `widgets.common.groups.${id}` });
    }
  }

  return result.length ? result : [{ id: 'general', labelKey: 'widgets.common.groups.general' }];
});

const fieldsFor = (groupId: string): IWidgetField[] =>
  definition.fields.filter((field) => (field.group ?? 'general') === groupId && !field.formatFor);

const formatFieldFor = (field: IWidgetField): IWidgetField | undefined =>
  definition.fields.find((item) => item.formatFor === field.key);

const formatBinding = (field: IWidgetField): string => {
  const formatField = formatFieldFor(field);
  return formatField ? bindingValue(formatField) : '';
};

const setFormat = (field: IWidgetField, value: string) => {
  const formatField = formatFieldFor(field);
  if (formatField) setBinding(formatField, value);
};

const placeholderFormat = (field: IWidgetField): string => `v + ' ${field.unit ?? '…'}'`;

const localizedField = (field: IWidgetField): IBlockField => ({
  ...field,
  label: translate(field.labelKey ?? field.label),
});

const bindingValue = (field: IWidgetField): string => getFieldBinding(field, draft.value.bindings);

const setBinding = (field: IWidgetField, value: string) => setFieldBinding(field, draft.value.bindings, value);

const displayValue = (key: string): string => {
  const value = resolved.value[key];

  if (value === undefined) return '—';
  if (typeof value === 'boolean') return value ? '1' : '0';

  return String(value);
};

const writeValue = (field: IWidgetField): string => {
  const binding = draft.value.bindings[`${field.key}Set`];
  return typeof binding === 'string' ? binding : '';
};

const setWrite = (field: IWidgetField, value: string) => {
  const key = `${field.key}Set`;

  if (!value.trim()) {
    delete draft.value.bindings[key];
    return;
  }

  draft.value.bindings[key] = value;
};

const writePlaceholder = (): string => '({ value: v })';

const createMetricId = (): string => `metric-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const addMetric = () => {
  if (!metricGroup.value) return;

  draft.value.metrics = {
    ...(draft.value.metrics ?? {}),
    [metricGroup.value]: [...metrics.value, { id: createMetricId(), label: '', value: '', format: '' }],
  };
};

const removeMetric = (id: string) => {
  if (!metricGroup.value) return;

  draft.value.metrics = {
    ...(draft.value.metrics ?? {}),
    [metricGroup.value]: metrics.value.filter((metric) => metric.id !== id),
  };
};

const updateMetric = (metric: IBlockMetric, patch: Partial<IBlockMetric>) => {
  Object.assign(metric, patch);
};

const openStyle = (metric: IBlockMetric) => {
  styleMetric.value = metric;
};

const applyMetricStyle = (style: IMetricStyle) => {
  if (styleMetric.value) Object.assign(styleMetric.value, { style });
};

const previewFor = (metric: IBlockMetric): string =>
  resolvedMetrics.value.find((item) => item.id === metric.id)?.value ?? '';

const onSelectPath = ({ path }: IVListObjectReturnData) => {
  const field = definition.fields.find((item) => item.key === pickerKey.value);

  if (field) setBinding(field, path);

  pickerKey.value = null;
};

let lastSaved = JSON.stringify(draft.value);
let saveTimer: ReturnType<typeof setTimeout> | null = null;

const flush = () => {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }

  const next = clone(draft.value);
  const serialized = JSON.stringify(next);

  if (serialized === lastSaved) return;

  lastSaved = serialized;
  emit('update:config', next);
};

const scheduleSave = () => {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 500);
};

watch(draft, scheduleSave, { deep: true });

const close = () => {
  flush();
  emit('close');
};

onUnmounted(flush);
</script>

<template>
  <VDialog :title="translate('widgets.settings.title')" size="lg" @close="close">
    <div class="flex max-h-120 flex-col gap-4 overflow-y-auto pe-1 scrollbar">
      <section v-for="group of groups" :key="group.id" class="flex flex-col gap-2">
        <div class="flex items-center gap-2 text-xs uppercase text-gray-dark-25 dark:text-gray-main">
          <VIcon v-if="group.icon" :name="group.icon" class="size-3.5" />
          <span>{{ translate(group.labelKey) }}</span>
        </div>

        <div v-for="field of fieldsFor(group.id)" :key="field.key" class="flex flex-col gap-2">
          <BlockFieldCard
            :field="localizedField(field)"
            :model-value="bindingValue(field)"
            :format-value="formatBinding(field)"
            :has-format="Boolean(formatFieldFor(field))"
            :placeholder="displayValue(field.key)"
            :placeholder-format="placeholderFormat(field)"
            :format-label="translate('widgets.settings.fieldFormat')"
            @update:model-value="setBinding(field, $event)"
            @update:format="setFormat(field, $event)"
            @pick="pickerKey = field.key"
            @reset="setBinding(field, '')"
          />

          <VTextField
            v-if="field.writable"
            active
            hide-message
            :model-value="writeValue(field)"
            :label="translate('widgets.settings.write')"
            :placeholder="writePlaceholder()"
            @update:model-value="setWrite(field, $event)"
          />
        </div>
      </section>

      <section v-if="metricGroup" class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 text-xs uppercase text-gray-dark-25 dark:text-gray-main">
            <VIcon name="chart" class="size-3.5" />
            <span>{{ translate('widgets.settings.metrics') }}</span>
          </div>

          <VButton
            type="icon"
            size="sm"
            variant="soft"
            color="cyan"
            :aria-label="translate('widgets.settings.addMetric')"
            :title="translate('widgets.settings.addMetric')"
            @click="addMetric"
          >
            <VIcon name="add" class="size-4" />
          </VButton>
        </div>

        <p
          v-if="!metrics.length"
          class="rounded-xl border border-gray-light-10/70 p-3 text-sm text-gray-dark-25 dark:border-white/10 dark:text-gray-main"
        >
          {{ translate('widgets.settings.noMetrics') }}
        </p>

        <VCard
          v-for="metric of metrics"
          :key="metric.id"
          variant="outline"
          padding="none"
        >
          <div class="flex flex-col gap-2 p-3">
          <div class="flex items-end gap-2">
            <VTextField
              active
              hide-message
              :model-value="metric.label"
              :label="translate('widgets.settings.metricLabel')"
              @update:model-value="updateMetric(metric, { label: $event })"
            />

            <VButton
              type="icon"
              size="sm"
              variant="soft"
              color="gray"
              :aria-label="translate('widgets.settings.metricStyle')"
              :title="translate('widgets.settings.metricStyle')"
              @click="openStyle(metric)"
            >
              <VIcon name="palette" class="size-4" />
            </VButton>

            <VButton
              type="icon"
              size="sm"
              variant="soft"
              color="red"
              :aria-label="translate('widgets.settings.removeMetric')"
              :title="translate('widgets.settings.removeMetric')"
              @click="removeMetric(metric.id)"
            >
              <VIcon name="trash" class="size-4" />
            </VButton>
          </div>

          <VFunc
            :value="metric.value"
            :args="[]"
            :params="['a', 'b', 'c', 'd']"
            :label="translate('widgets.settings.metricValue')"
            @change="updateMetric(metric, { value: $event })"
          />

          <VFunc
            :value="metric.format"
            :args="[]"
            :params="['a', 'b', 'c', 'd']"
            :prefix="['v']"
            :label="translate('widgets.settings.metricFormat')"
            @change="updateMetric(metric, { format: $event })"
          />
          </div>
        </VCard>
      </section>
    </div>

    <BlockMetricStyleDialog
      v-if="styleMetric"
      :label="styleMetric.label"
      :style="styleMetric.style"
      :preview="previewFor(styleMetric)"
      @update="applyMetricStyle"
      @close="styleMetric = null"
    />

    <VDialog
      v-if="pickerKey"
      :title="translate('widgets.settings.pick')"
      size="md"
      @close="pickerKey = null"
    >
      <div class="relative max-h-120 overflow-auto scrollbar">
        <VListObject :items="context.roots" @click="onSelectPath" />
      </div>
    </VDialog>
  </VDialog>
</template>
