<script setup lang="ts">
import VButton from '@/components/ui/button/VButton.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';

import { useOptionalI18n } from '@/composables/useOptionalI18n';
import type { IScriptDiscardDialogEmits, IScriptDiscardDialogProps } from './types';

const props = defineProps<IScriptDiscardDialogProps>();
const translate = useOptionalI18n(props.t);
const emit = defineEmits<IScriptDiscardDialogEmits>();
</script>

<template>
  <VDialog size="sm" :title="translate('scriptStudio.unsavedTitle')" @close="emit('cancel')">
    <p class="text-sm text-gray-dark-30 dark:text-white/70">{{ translate('scriptStudio.unsavedHint') }}</p>
    <div class="mt-5 flex justify-end gap-2">
      <VButton size="sm" variant="outline" color="gray" @click="emit('discard')">
        {{ translate('scriptStudio.dontSave') }}
      </VButton>
      <VButton size="sm" color="blue" variant="solid" @click="emit('save')">
        {{ translate('save') }}
      </VButton>
    </div>
  </VDialog>
</template>
