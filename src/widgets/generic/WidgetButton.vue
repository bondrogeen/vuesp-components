<script setup lang="ts">
import { computed } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

import { useWidgetI18n } from '../composables/useWidgetI18n';
import WidgetShell from '../core/WidgetShell.vue';
import type { IWidgetButtonEmits, IWidgetButtonProps } from './types';

defineOptions({ inheritAttrs: false });

const {
  title = '',
  subtitle = '',
  label = '',
  icon = '',
  color = 'cyan',
  variant = 'soft',
  disabled = false,
  loading = false,
  config = {},
  t,
  editable = false,
} = defineProps<IWidgetButtonProps>();

const emit = defineEmits<IWidgetButtonEmits>();

const translate = useWidgetI18n(t, config.locale);
const shellTitle = computed(() => config.title ?? (title || label || translate('widgets.button.title')));

const onPress = () => {
  emit('press');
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
    <div class="flex h-full items-center justify-center">
      <VButton block :color="color" :variant="variant" :disabled="disabled" :loading="loading" @click="onPress">
        <VIcon v-if="icon" :name="icon" class="size-4" />
        {{ label || shellTitle }}
      </VButton>
    </div>
  </WidgetShell>
</template>
