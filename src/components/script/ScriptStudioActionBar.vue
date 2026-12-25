<script setup lang="ts">
import { toRefs } from 'vue';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

import { useOptionalI18n } from '@/composables/useOptionalI18n';
import type { IScriptStudioActionBarEmits, IScriptStudioActionBarProps } from './types';

const props = defineProps<IScriptStudioActionBarProps>();
const translate = useOptionalI18n(props.t);
const { lineCount, byteCount, stackMax } = toRefs(props);
const emit = defineEmits<IScriptStudioActionBarEmits>();
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <VButton size="sm" variant="soft" color="gray" @click="emit('details')">
        <VIcon name="list-check" :size="14" />
        {{ translate('scriptStudio.details') }}
      </VButton>
      <VButton
        size="sm"
        variant="soft"
        color="gray"
        href="https://docs.vuesp.ru/vuesp/scripts/"
        target="_blank"
        rel="noreferrer"
        :title="translate('scriptStudio.scriptDocs')"
        :aria-label="translate('scriptStudio.scriptDocs')"
      >
        <VIcon name="book-open" :size="14" />
      </VButton>
    </div>

    <span class="font-mono text-xs text-gray-dark-25 dark:text-gray-main">
      {{ lineCount }} {{ translate('scriptStudio.lines') }} · {{ byteCount }} {{ translate('scriptStudio.bytes') }} · {{ translate('scriptStudio.stack') }}
      {{ stackMax ?? '—' }}
    </span>
  </div>
</template>
