import { computed, nextTick, onMounted, onScopeDispose, ref, useTemplateRef, watch } from 'vue';
import type { TI18nGet } from '@/plugins/i18n/types';
import type { CapabilityManifest, CompileError, IArgumentCompletion, TRemoteEvents } from '@/script/core';
import { useToast } from '@/components/ui/toast/useToast';
import { useOptionalI18n } from '@/composables/useOptionalI18n';
import {
  SCRIPT_NAME_MAX_LENGTH,
  downloadBlob,
  getMessageText,
  getScriptNameFromFile,
  isScriptActive,
  isValidScriptName,
} from './helpers';
import type {
  IRuntimeMetric,
  IScriptListItem,
  IScriptStudioAdapter,
  IScriptStudioContext,
  IScriptStudioDetails,
  ISuggestion,
} from './types';

type TDiscardAction =
  | { type: 'select'; name: string }
  | { type: 'run'; name: string }
  | { type: 'reload' }
  | { type: 'new' }
  | { type: 'import'; fileName: string; source: string };

interface IScriptStudioEditorExpose {
  focus(): void;
}

const DEFAULT_MAX_SCRIPTS = 50;
const DEFAULT_IMPORT_ACCEPT = '.js,.txt';
const RAN_FLASH_MS = 2500;

export const useScriptStudio = (adapter: IScriptStudioAdapter, t?: TI18nGet) => {
  const options = adapter.options;
  const translate = useOptionalI18n(t);
  const scripts = adapter.scripts;
  const logs = adapter.logs;

  const name = ref('');
  const source = ref('');
  const savedName = ref('');
  const savedSource = ref('');
  const savedSettings = ref(adapter.getSettingsSignature?.() ?? '');
  const message = ref('');
  const isMessageError = ref(false);
  const busyCount = ref(0);
  const isSettingsOpen = ref(false);
  const isRenameOpen = ref(false);
  const isDetailsOpen = ref(false);
  const deleteTarget = ref<string | null>(null);
  const discardAction = ref<TDiscardAction | null>(null);
  const details = ref<IScriptStudioDetails | null>(null);
  const ranName = ref<string | null>(null);

  const editorRef = useTemplateRef<IScriptStudioEditorExpose>('editor');
  const importInputRef = useTemplateRef<HTMLInputElement>('importInput');

  const toast = useToast();
  const toastIds = new Set<number>();
  let ranTimer: ReturnType<typeof setTimeout> | null = null;

  const pruneToastIds = (): void => {
    const liveIds = new Set(toast.toasts.map((item) => item.id));
    toastIds.forEach((id) => {
      if (!liveIds.has(id)) toastIds.delete(id);
    });
  };

  const removeToasts = (): void => {
    toastIds.forEach((id) => toast.remove(id));
    toastIds.clear();
  };

  const setMessage = (text: string, isError = false): void => {
    if (!text) return;
    message.value = text;
    isMessageError.value = isError;
    pruneToastIds();
    const id = isError
      ? toast.error({ title: text, duration: 6000 })
      : toast.info({ title: text, duration: 2500 });
    toastIds.add(id);
  };

  const clearMessage = (): void => {
    message.value = '';
    isMessageError.value = false;
    removeToasts();
  };

  const setError = (text: string): void => {
    setMessage(text, true);
  };

  const reportError = (error: unknown): void => {
    setError(getMessageText(error));
  };

  const context: IScriptStudioContext = {
    setMessage,
    clearMessage,
  };

  try {
    adapter.onAttach?.(context);
  } catch (error) {
    reportError(error);
  }

  const isBusy = computed(() => busyCount.value > 0 || Boolean(adapter.isBusy?.()));
  const isVmAvailable = computed(() => adapter.isVmAvailable());
  const manifest = computed<CapabilityManifest>(() => adapter.getManifest());
  const errors = computed<readonly CompileError[]>(() => adapter.getErrors());
  const suggestions = computed<readonly ISuggestion[]>(() => adapter.getSuggestions());
  const argumentCompletions = computed<readonly IArgumentCompletion[]>(() => adapter.getArgumentCompletions());
  const remoteEvents = computed<TRemoteEvents>(() => adapter.getRemoteEvents?.() ?? {});
  const stackMax = computed<number | null>(() => adapter.getStackMax());
  const byteCount = computed<number>(() => adapter.getByteCount());
  const metrics = computed<IRuntimeMetric[]>(() => adapter.getMetrics());

  const settingsSignature = computed(() => adapter.getSettingsSignature?.() ?? '');
  const isDirty = computed(
    () => source.value !== savedSource.value || name.value !== savedName.value || settingsSignature.value !== savedSettings.value,
  );

  const currentEntry = computed(() => scripts.value.find((item) => item.name === name.value) ?? null);
  const draftName = computed(() => (name.value && !currentEntry.value ? name.value : null));
  const scriptNames = computed(() => scripts.value.map((item) => item.name));
  const isDownloadAvailable = computed(() => Boolean(source.value.trim()));
  const lineCount = computed(() => source.value.split('\n').length);
  const maxScripts = computed(() => {
    const value = options.maxScripts ?? manifest.value.maxScripts;
    return value > 0 ? value : DEFAULT_MAX_SCRIPTS;
  });
  const hasDetails = computed(() => Boolean(options.details && adapter.getDetails));
  const importAccept = computed(() => options.importAccept ?? DEFAULT_IMPORT_ACCEPT);
  const isDiscardOpen = computed(() => discardAction.value !== null);

  const withBusy = async <T>(fn: () => Promise<T> | T): Promise<T> => {
    busyCount.value += 1;
    try {
      return await fn();
    } finally {
      busyCount.value -= 1;
    }
  };

  const focusEditor = (): void => {
    void nextTick(() => editorRef.value?.focus());
  };

  const flashRan = (scriptName: string): void => {
    ranName.value = scriptName;
    if (ranTimer !== null) clearTimeout(ranTimer);
    ranTimer = setTimeout(() => {
      ranName.value = null;
      ranTimer = null;
    }, RAN_FLASH_MS);
  };

  const getNameError = (candidate: string, excludeName: string | null): string | null => {
    if (!candidate || candidate.length > SCRIPT_NAME_MAX_LENGTH || !isValidScriptName(candidate)) {
      return translate('scriptStudio.nameHint');
    }
    if (scripts.value.some((item) => item.name === candidate && item.name !== excludeName)) {
      return translate('scriptStudio.nameTaken');
    }
    return adapter.onRenameValidation?.(candidate) ?? null;
  };

  const loadScript = async (scriptName: string): Promise<boolean> => {
    try {
      const payload = await withBusy(() => adapter.load(scriptName));
      if (!payload) return false;
      name.value = payload.name;
      source.value = payload.source;
      savedSource.value = payload.source;
      savedName.value = payload.name;
      savedSettings.value = adapter.getSettingsSignature?.() ?? '';
      ranName.value = null;
      return true;
    } catch (error) {
      reportError(error);
      return false;
    }
  };

  const createDraft = (): void => {
    let index = 1;
    while (scripts.value.some((item) => item.name === `script${index}`)) index += 1;
    name.value = `script${index}`;
    source.value = '';
    savedSource.value = '';
    savedName.value = '';
    adapter.resetDraft?.();
    savedSettings.value = adapter.getSettingsSignature?.() ?? '';
    ranName.value = null;
    focusEditor();
  };

  const applyImported = (fileName: string, text: string): void => {
    const existingNames = scripts.value.map((item) => item.name);
    name.value = getScriptNameFromFile(fileName, existingNames);
    source.value = text;
    savedSource.value = '';
    savedName.value = '';
    adapter.resetDraft?.();
    savedSettings.value = adapter.getSettingsSignature?.() ?? '';
    ranName.value = null;
    setMessage(translate('scriptStudio.imported'));
    focusEditor();
  };

  const saveScript = async (isRunAfterSave: boolean): Promise<boolean> => {
    if (!adapter.isVmAvailable()) {
      setError(translate('scriptStudio.vmUnavailableHint'));
      return false;
    }
    const targetName = name.value.trim();
    if (targetName !== name.value) name.value = targetName;
    let validationError: string | null;
    try {
      validationError = getNameError(targetName, savedName.value || null);
    } catch (error) {
      reportError(error);
      return false;
    }
    if (validationError) {
      setError(validationError);
      return false;
    }
    const targetSource = source.value;
    try {
      const result = await withBusy(() => adapter.save({ name: targetName, source: targetSource, runAfter: isRunAfterSave }));
      const savedTarget = result.name || targetName;
      if (name.value === targetName) name.value = savedTarget;
      savedName.value = savedTarget;
      savedSource.value = targetSource;
      savedSettings.value = adapter.getSettingsSignature?.() ?? '';
      setMessage(isRunAfterSave ? translate('scriptStudio.started') : translate('scriptStudio.saved'));
      await withBusy(() => adapter.refresh());
      if (isRunAfterSave) {
        const entry = scripts.value.find((item) => item.name === savedTarget);
        if (!entry || !isScriptActive(entry.state)) flashRan(savedTarget);
      }
      return true;
    } catch (error) {
      reportError(error);
      return false;
    }
  };

  const runScript = async (scriptName: string): Promise<boolean> => {
    if (!adapter.isVmAvailable()) {
      setError(translate('scriptStudio.vmUnavailableHint'));
      return false;
    }
    try {
      await withBusy(() => adapter.run(scriptName));
      setMessage(translate('scriptStudio.started'));
      await withBusy(() => adapter.refresh());
      const entry = scripts.value.find((item) => item.name === scriptName);
      if (!entry || !isScriptActive(entry.state)) flashRan(scriptName);
      return true;
    } catch (error) {
      reportError(error);
      return false;
    }
  };

  const stopScript = async (scriptName: string): Promise<boolean> => {
    try {
      await withBusy(() => adapter.stop(scriptName));
      setMessage(translate('scriptStudio.stopped'));
      if (ranName.value === scriptName) ranName.value = null;
      await withBusy(() => adapter.refresh());
      return true;
    } catch (error) {
      reportError(error);
      return false;
    }
  };

  const reloadScript = async (): Promise<void> => {
    clearMessage();
    try {
      await withBusy(() => adapter.refresh());
      const hasCurrent = Boolean(name.value) && scripts.value.some((item) => item.name === name.value);
      if (hasCurrent) {
        await loadScript(name.value);
        return;
      }
      const preferred = scripts.value.find((item) => item.name === 'boot') ?? scripts.value[0];
      if (preferred) {
        await loadScript(preferred.name);
        return;
      }
      createDraft();
    } catch (error) {
      reportError(error);
    }
  };

  const runDiscardAction = async (): Promise<void> => {
    const action = discardAction.value;
    discardAction.value = null;
    if (!action) return;
    if (action.type === 'select') {
      await loadScript(action.name);
      return;
    }
    if (action.type === 'run') {
      const isLoaded = await loadScript(action.name);
      if (isLoaded && name.value === action.name) await runScript(action.name);
      return;
    }
    if (action.type === 'reload') {
      await reloadScript();
      return;
    }
    if (action.type === 'new') {
      createDraft();
      return;
    }
    applyImported(action.fileName, action.source);
  };

  const onSave = async (): Promise<void> => {
    if (isBusy.value) return;
    await saveScript(false);
  };

  const onRunShortcut = async (): Promise<void> => {
    if (isBusy.value || !name.value) return;
    if (isDirty.value) {
      await saveScript(true);
      return;
    }
    await runScript(name.value);
  };

  const onSelectScript = async (script: IScriptListItem): Promise<void> => {
    if (isBusy.value || script.name === name.value) return;
    if (isDirty.value) {
      discardAction.value = { type: 'select', name: script.name };
      return;
    }
    await loadScript(script.name);
  };

  const onToggleRun = async (script: IScriptListItem): Promise<void> => {
    if (isBusy.value) return;
    if (isScriptActive(script.state)) {
      await stopScript(script.name);
      return;
    }
    if (script.name === name.value && isDirty.value) {
      await saveScript(true);
      return;
    }
    if (script.name !== name.value) {
      if (isDirty.value) {
        discardAction.value = { type: 'run', name: script.name };
        return;
      }
      const isLoaded = await loadScript(script.name);
      if (!isLoaded || name.value !== script.name) return;
    }
    await runScript(script.name);
  };

  const onReload = async (): Promise<void> => {
    if (isBusy.value) return;
    if (isDirty.value) {
      discardAction.value = { type: 'reload' };
      return;
    }
    await reloadScript();
  };

  const onNewScript = async (): Promise<void> => {
    if (isBusy.value) return;
    if (scripts.value.length >= maxScripts.value) {
      setError(translate('scriptStudio.scriptsLimit'));
      return;
    }
    if (isDirty.value) {
      discardAction.value = { type: 'new' };
      return;
    }
    createDraft();
  };

  const onAskDelete = (scriptName: string): void => {
    if (isBusy.value) return;
    deleteTarget.value = scriptName;
  };

  const onCloseDelete = (): void => {
    deleteTarget.value = null;
  };

  const onConfirmDelete = async (): Promise<void> => {
    const target = deleteTarget.value;
    if (!target || isBusy.value) return;
    const wasCurrent = name.value === target;
    try {
      await withBusy(() => adapter.remove(target));
      deleteTarget.value = null;
      setMessage(translate('scriptStudio.deleted'));
      await withBusy(() => adapter.refresh());
      if (!wasCurrent) return;
      const next = scripts.value.find((item) => item.name !== target);
      if (next) {
        await loadScript(next.name);
        return;
      }
      createDraft();
    } catch (error) {
      reportError(error);
    }
  };

  const onStopAll = async (): Promise<void> => {
    if (isBusy.value) return;
    try {
      await withBusy(() => adapter.stopAll());
      setMessage(translate('scriptStudio.stopped'));
      ranName.value = null;
      await withBusy(() => adapter.refresh());
    } catch (error) {
      reportError(error);
    }
  };

  const onImportClick = (): void => {
    if (isBusy.value) return;
    importInputRef.value?.click();
  };

  const onImportFile = async (event: Event): Promise<void> => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || isBusy.value) return;
    let text = '';
    try {
      text = await file.text();
    } catch (error) {
      reportError(error);
      return;
    }
    if (!text.trim()) {
      setMessage(translate('scriptStudio.importEmpty'));
      return;
    }
    if (isDirty.value) {
      discardAction.value = { type: 'import', fileName: file.name, source: text };
      return;
    }
    applyImported(file.name, text);
  };

  const onDiscardSave = async (): Promise<void> => {
    if (isBusy.value) return;
    if (!(await saveScript(false))) return;
    await runDiscardAction();
  };

  const onDiscardDiscard = async (): Promise<void> => {
    if (isBusy.value) return;
    await runDiscardAction();
  };

  const onCancelDiscard = (): void => {
    discardAction.value = null;
  };

  const onDownload = (): void => {
    if (!source.value.trim()) return;
    downloadBlob(source.value, `${name.value || 'script'}.js`, 'text/javascript');
  };

  const onRenameOpen = (): void => {
    isRenameOpen.value = true;
  };

  const onCloseRename = (): void => {
    isRenameOpen.value = false;
  };

  const onRenameSave = async (rawNextName: string): Promise<void> => {
    if (isBusy.value) return;
    const nextName = rawNextName.trim().toLowerCase();
    if (nextName === name.value) {
      isRenameOpen.value = false;
      return;
    }
    const currentSavedName = savedName.value;
    let validationError: string | null;
    try {
      validationError = getNameError(nextName, currentSavedName || null);
    } catch (error) {
      reportError(error);
      return;
    }
    if (validationError) {
      setError(validationError);
      return;
    }
    if (adapter.rename && currentSavedName) {
      try {
        const renamed = await withBusy(() => adapter.rename?.(currentSavedName, nextName));
        const finalName = renamed || nextName;
        isRenameOpen.value = false;
        name.value = finalName;
        savedName.value = finalName;
        savedSettings.value = adapter.getSettingsSignature?.() ?? '';
        setMessage(translate('scriptStudio.saved'));
        await withBusy(() => adapter.refresh());
      } catch (error) {
        reportError(error);
      }
      return;
    }
    isRenameOpen.value = false;
    name.value = nextName;
  };

  const onClearLogs = async (): Promise<void> => {
    if (isBusy.value) return;
    try {
      await withBusy(async () => {
        await adapter.clearLogs(name.value);
      });
    } catch (error) {
      reportError(error);
    }
  };

  const onToggleSettings = (): void => {
    isSettingsOpen.value = !isSettingsOpen.value;
  };

  const onOpenDetails = (): void => {
    if (!hasDetails.value) return;
    details.value = adapter.getDetails?.() ?? { disassembly: '', hex: '' };
    isDetailsOpen.value = true;
  };

  const onCloseDetails = (): void => {
    isDetailsOpen.value = false;
  };

  const initialize = async (): Promise<void> => {
    await withBusy(async () => {
      try {
        await adapter.init?.();
        await adapter.refresh();
        const preferred = scripts.value.find((item) => item.name === 'boot') ?? scripts.value[0];
        if (preferred) {
          await loadScript(preferred.name);
        } else if (adapter.isVmAvailable()) {
          createDraft();
        }
      } catch (error) {
        reportError(error);
      }
    });
    if (!adapter.isVmAvailable() && !isMessageError.value) {
      setError(translate('scriptStudio.vmUnavailableHint'));
    }
  };

  watch(source, (value) => {
    ranName.value = null;
    try {
      adapter.onSourceChange?.(value);
    } catch (error) {
      reportError(error);
    }
  });

  onMounted(() => {
    void initialize();
  });

  onScopeDispose(() => {
    if (ranTimer !== null) {
      clearTimeout(ranTimer);
      ranTimer = null;
    }
    removeToasts();
    adapter.destroy?.();
  });

  return {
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
    remoteEvents,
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
  };
};
