<script setup lang="ts">
import { computed, ref } from 'vue';



import type { IBlockResolvedMetric } from '@/components/block/data/types';
import { evaluateWidgetExpression, resolveBlockBindings } from '@/components/block/data/resolver';

import type { IWidgetHostEmits, IWidgetHostProps } from './types';
import WidgetSettings from './WidgetSettings.vue';

const {
  definition,
  config,
  context,
  widgetConfig = {},
  t,
  locale = 'en',
  editable = false,
} = defineProps<IWidgetHostProps>();

const emit = defineEmits<IWidgetHostEmits>();

const settings = ref(false);

const resolved = computed(() => resolveBlockBindings(definition, config, context));

const widgetData = computed(() => {
  const { metrics, ...rest } = resolved.value;

  if (!definition.metrics) return rest;

  const groups = metrics as Record<string, IBlockResolvedMetric[]> | undefined;

  return { ...rest, metrics: Object.values(groups ?? {}).flat() };
});

const onSettings = () => {
  if (editable) settings.value = true;
};

const onValueChange = (value: unknown) => {
  const field = 'modelValue';
  const binding = config.bindings[`${field}Set`];
  const expression = typeof binding === 'string' ? binding : binding?.expr;
  const command = expression ? evaluateWidgetExpression(expression, context, resolved.value, value) : undefined;

  emit('action', { field, value, command });
};
</script>

<template>
  <component
    :is="definition.component"
    v-bind="widgetData"
    :config="widgetConfig"
    :t="t"
    :editable="editable"
    @settings="onSettings"
    @press="emit('press')"
    @update:model-value="onValueChange"
  />

  <WidgetSettings
    v-if="settings"
    :definition="definition"
    :config="config"
    :context="context"
    :t="t"
    :locale="locale"
    @close="settings = false"
    @update:config="emit('update:config', $event)"
  />
</template>
