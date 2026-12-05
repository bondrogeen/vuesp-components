<script setup lang="ts">
import { ref } from 'vue';
import { toRefs } from 'vue';
import VButton from '@/components/ui/button/VButton.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

import { useOptionalI18n } from '@/composables/useOptionalI18n';
import { copyText } from '@/components/script/helpers';
import type { IScriptDetailsDialogEmits, IScriptDetailsDialogProps } from './types';

type TDetailsTab = 'disasm' | 'hex';

const props = defineProps<IScriptDetailsDialogProps>();
const translate = useOptionalI18n(props.t);
const { disassembly, hex } = toRefs(props);
const emit = defineEmits<IScriptDetailsDialogEmits>();

const tab = ref<TDetailsTab>('disasm');

const onCopy = async () => {
  if (hex.value) await copyText(hex.value);
};
</script>

<template>
  <VDialog size="lg" :title="translate('scriptStudio.details')" @close="emit('close')">
    <div class="flex flex-wrap items-center gap-2 pb-2">
      <div class="flex h-8 items-center gap-1 rounded-md ring-1 ring-inset ring-gray-light-10/70 dark:ring-white/10">
        <VButton
          size="sm"
          :variant="tab === 'disasm' ? 'soft' : 'ghost'"
          :color="tab === 'disasm' ? 'blue' : 'gray'"
          @click="tab = 'disasm'"
        >
          {{ translate('scriptStudio.disassembly') }}
        </VButton>
        <VButton
          size="sm"
          :variant="tab === 'hex' ? 'soft' : 'ghost'"
          :color="tab === 'hex' ? 'blue' : 'gray'"
          @click="tab = 'hex'"
        >
          {{ 'HEX' }}
        </VButton>
      </div>
      <VButton
        v-if="tab === 'hex'"
        size="sm"
        variant="ghost"
        color="gray"
        class="ml-auto"
        :disabled="!hex"
        @click="onCopy"
      >
        <VIcon name="copy" :size="14" />
        {{ translate('scriptStudio.copy') }}
      </VButton>
    </div>

    <pre
      v-if="tab === 'disasm'"
      class="m-0 max-h-96 overflow-auto whitespace-pre rounded-md bg-gray-dark-40/[0.05] p-4 font-mono text-xs leading-6 scrollbar dark:bg-black/35"
    >{{ disassembly || '—' }}</pre>
    <pre
      v-else
      class="m-0 max-h-96 overflow-auto whitespace-pre rounded-md bg-gray-dark-40/[0.05] p-4 font-mono text-xs leading-6 scrollbar dark:bg-black/35"
    >{{ hex || '—' }}</pre>
  </VDialog>
</template>
