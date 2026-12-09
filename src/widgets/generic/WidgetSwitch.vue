<script setup lang="ts">
import { computed } from 'vue';

import VSwitch from '@/components/ui/switch/VSwitch.vue';

import { useWidgetI18n } from '../composables/useWidgetI18n';
import WidgetShell from '../core/WidgetShell.vue';
import WidgetStatus from '../primitives/WidgetStatus.vue';
import type { IWidgetSwitchEmits, IWidgetSwitchProps } from './types';

defineOptions({ inheritAttrs: false });

const {
  title = '',
  subtitle = '',
  label = '',
  disabled = false,
  loading = false,
  config = {},
  t,
  editable = false,
} = defineProps<IWidgetSwitchProps>();

const model = defineModel<boolean>('modelValue', { default: false });

const emit = defineEmits<IWidgetSwitchEmits>();

const translate = useWidgetI18n(t, config.locale);
const shellTitle = computed(() => config.title ?? (title || label || translate('widgets.switch.title')));
const stateLabel = computed(() => translate(model.value ? 'widgets.switch.on' : 'widgets.switch.off'));

const onToggle = (value: boolean) => {
  model.value = value;
  emit('change', value);
};
</script>

<template>
  <WidgetShell
    :title="shellTitle"
    :subtitle="config.subtitle ?? subtitle"
    icon="bolt"
    :variant="config.variant"
    :tone="config.tone"
    :show-header="config.showHeader"
    :editable="editable"
    :settings-label="translate('widgets.common.settings')"
    v-bind="$attrs"
    @settings="emit('settings')"
  >
    <div class="flex h-full flex-col items-center justify-center gap-3">
      <VSwitch v-model="model" :disabled="disabled" :loading="loading" @update:model-value="onToggle" />
      <WidgetStatus :label="stateLabel" :tone="model ? 'success' : 'neutral'" icon="bolt" />
    </div>
  </WidgetShell>
</template>
