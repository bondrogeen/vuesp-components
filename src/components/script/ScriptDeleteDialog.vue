<script setup lang="ts">
import { toRefs } from 'vue';
import VButton from '@/components/ui/button/VButton.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';

import { useOptionalI18n } from '@/composables/useOptionalI18n';
import type { IScriptDeleteDialogEmits, IScriptDeleteDialogProps } from './types';

const props = defineProps<IScriptDeleteDialogProps>();
const translate = useOptionalI18n(props.t);
const { name, isBusy } = toRefs(props);
const emit = defineEmits<IScriptDeleteDialogEmits>();
</script>

<template>
  <VDialog size="sm" :title="translate('scriptStudio.deleteConfirm')" @close="emit('close')">
    <p class="text-sm text-gray-dark-30 dark:text-white/70">
      <span class="font-mono">{{ name }}</span> — {{ translate('scriptStudio.deleteHint') }}
    </p>
    <div class="mt-5 flex justify-end gap-2">
      <VButton size="sm" variant="outline" color="gray" @click="emit('close')">
        {{ translate('scriptStudio.cancel') }}
      </VButton>
      <VButton size="sm" color="red" variant="solid" :disabled="isBusy" @click="emit('confirm')">
        {{ translate('scriptStudio.delete') }}
      </VButton>
    </div>
  </VDialog>
</template>
