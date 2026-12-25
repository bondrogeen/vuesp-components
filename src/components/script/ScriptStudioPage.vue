<script setup lang="ts">
import { computed, useSlots } from 'vue';
import type { Slots } from 'vue';
import VAlert from '@/components/ui/alert/VAlert.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import BytecodeEditor from '@/script/ui/BytecodeEditor.vue';

import ScriptDeleteDialog from './ScriptDeleteDialog.vue';
import ScriptDetailsDialog from './ScriptDetailsDialog.vue';
import ScriptDiscardDialog from './ScriptDiscardDialog.vue';
import ScriptRenameDialog from './ScriptRenameDialog.vue';
import ScriptStudioLogs from './ScriptStudioLogs.vue';
import ScriptStudioMetrics from './ScriptStudioMetrics.vue';
import ScriptStudioTabs from './ScriptStudioTabs.vue';
import ScriptStudioToolbar from './ScriptStudioToolbar.vue';
import type { IScriptStudioPageExpose, IScriptStudioPageProps } from './types';
import { useScriptStudio } from './useScriptStudio';

const { adapter, t } = defineProps<IScriptStudioPageProps>();
const slots: Slots = useSlots();

const {
  options,
  translate,
  scripts,
  logs,
  name,
  source,
  message,
  isMessageError,
  isBusy,
  isDirty,
  isVmAvailable,
  isDownloadAvailable,
  isSettingsOpen,
  isRenameOpen,
  isDetailsOpen,
  isDiscardOpen,
  deleteTarget,
  details,
  ranName,
  draftName,
  scriptNames,
  lineCount,
  byteCount,
  stackMax,
  manifest,
  errors,
  suggestions,
  argumentCompletions,
  metrics,
  maxScripts,
  hasDetails,
  importAccept,
  setMessage,
  setError,
  clearMessage,
  onSave,
  onRunShortcut,
  onSelectScript,
  onToggleRun,
  onReload,
  onNewScript,
  onAskDelete,
  onConfirmDelete,
  onCloseDelete,
  onStopAll,
  onImportClick,
  onImportFile,
  onDiscardSave,
  onDiscardDiscard,
  onCancelDiscard,
  onDownload,
  onRenameOpen,
  onCloseRename,
  onRenameSave,
  onClearLogs,
  onToggleSettings,
  onOpenDetails,
  onCloseDetails,
} = useScriptStudio(adapter, t);

const sourceModel = computed<string>({
  get: () => source.value,
  set: (value) => {
    source.value = value;
  },
});

const hasSettingsActions = computed<boolean>(
  () => hasDetails.value || Boolean(options.docsUrl) || Boolean(slots['settings-actions']),
);

const expose: IScriptStudioPageExpose = {
  get message() {
    return message.value;
  },
  get isMessageError() {
    return isMessageError.value;
  },
  setMessage,
  setError,
  clearMessage,
};
defineExpose(expose);
</script>

<template>
  <div>
    <VAlert v-if="message" :variant="isMessageError ? 'error' : 'info'" class="mb-4" dismissible @dismiss="clearMessage">
      <span :class="{ 'whitespace-pre-wrap font-mono text-xs': isMessageError }">{{ message }}</span>
    </VAlert>

    <VCard variant="glass" padding="none" class="flex min-w-0 flex-col">
      <ScriptStudioToolbar
        :t="translate"
        :name="name"
        :is-busy="isBusy"
        :is-vm-available="isVmAvailable"
        :is-settings-open="isSettingsOpen"
        :is-download-available="isDownloadAvailable"
        :is-dirty="isDirty"
        @save="onSave"
        @rename="onRenameOpen"
        @reload="onReload"
        @import="onImportClick"
        @download="onDownload"
        @stop-all="onStopAll"
        @toggle-settings="onToggleSettings"
      />

      <ScriptStudioMetrics v-if="isSettingsOpen" :t="translate" :metrics="metrics">
        <div v-if="hasSettingsActions" class="flex flex-wrap items-center gap-2">
          <VButton v-if="hasDetails" size="sm" variant="soft" color="gray" @click="onOpenDetails">
            <VIcon name="list-check" :size="14" />
            {{ translate('scriptStudio.details') }}
          </VButton>
          <VButton
            v-if="options.docsUrl"
            size="sm"
            variant="soft"
            color="gray"
            :href="options.docsUrl"
            target="_blank"
            rel="noreferrer"
            :title="translate('scriptStudio.scriptDocs')"
            :aria-label="translate('scriptStudio.scriptDocs')"
          >
            <VIcon name="book-open" :size="14" />
          </VButton>
          <slot name="settings-actions" />
        </div>
        <div v-if="$slots.settings" :class="{ 'mt-3': hasSettingsActions }">
          <slot name="settings" />
        </div>
      </ScriptStudioMetrics>

      <ScriptStudioTabs
        :t="translate"
        :scripts="scripts"
        :active-name="name"
        :draft-name="draftName"
        :is-busy="isBusy"
        :is-dirty="isDirty"
        :max-scripts="maxScripts"
        :ran-name="ranName"
        @select="onSelectScript"
        @toggle-run="onToggleRun"
        @remove="onAskDelete"
        @create="onNewScript"
      />

      <BytecodeEditor
        ref="editor"
        v-model="sourceModel"
        :manifest="manifest"
        :script-names="scriptNames"
        :errors="errors"
        :device-suggestions="suggestions"
        :argument-completions="argumentCompletions"
        :default-suggestions="options.defaultSuggestions !== false"
        :line-count="lineCount"
        :byte-count="byteCount"
        :stack-max="stackMax"
        :t="translate"
        @save="onSave"
        @run="onRunShortcut"
      />

      <ScriptStudioLogs :t="translate" :name="name" :logs="logs" @clear="onClearLogs" />
    </VCard>

    <ScriptDetailsDialog
      v-if="isDetailsOpen && details"
      :t="translate"
      :disassembly="details.disassembly"
      :hex="details.hex"
      @close="onCloseDetails"
    />
    <ScriptDeleteDialog
      v-if="deleteTarget"
      :t="translate"
      :name="deleteTarget"
      :is-busy="isBusy"
      @confirm="onConfirmDelete"
      @close="onCloseDelete"
    />
    <ScriptRenameDialog v-if="isRenameOpen" :t="translate" :name="name" :is-busy="isBusy" @save="onRenameSave" @close="onCloseRename" />
    <ScriptDiscardDialog v-if="isDiscardOpen" :t="translate" @save="onDiscardSave" @discard="onDiscardDiscard" @cancel="onCancelDiscard" />
    <input ref="importInput" type="file" :accept="importAccept" class="hidden" @change="onImportFile" />
  </div>
</template>
