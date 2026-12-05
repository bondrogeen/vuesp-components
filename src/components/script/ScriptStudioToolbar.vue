<script setup lang="ts">
import { computed } from 'vue';
import VButton from '@/components/ui/button/VButton.vue';
import VDropdown from '@/components/ui/dropdown/VDropdown.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import type { IListItem } from '@/types';

import { useOptionalI18n } from '@/composables/useOptionalI18n';
import type { IScriptStudioToolbarEmits, IScriptStudioToolbarProps } from './types';

const props = defineProps<IScriptStudioToolbarProps>();
const translate = useOptionalI18n(props.t);
const emit = defineEmits<IScriptStudioToolbarEmits>();

type TMenuAction = 'reload' | 'import' | 'download' | 'stop-all';

interface IMenuEntry extends IListItem<TMenuAction> {
  icon: string;
}

const menuItems = computed<IMenuEntry[]>(() => {
  const items: IMenuEntry[] = [
    { name: translate('scriptStudio.reloaded'), value: 'reload', icon: 'refresh' },
    { name: translate('scriptStudio.import'), value: 'import', icon: 'upload' },
  ];
  if (props.isDownloadAvailable) {
    items.push({ name: translate('scriptStudio.download'), value: 'download', icon: 'download' });
  }
  items.push({ name: translate('scriptStudio.stopAll'), value: 'stop-all', icon: 'stop-circle' });
  return items;
});

const onMenu = (item: IMenuEntry, hide: (event: Event) => void) => {
  hide(new Event('hide'));
  const { value } = item;
  if (value === 'reload') emit('reload');
  if (value === 'import') emit('import');
  if (value === 'download') emit('download');
  if (value === 'stop-all') emit('stop-all');
};
</script>

<template>
  <div class="flex flex-wrap items-center gap-3 border-b border-gray-light-10/70 px-3 py-2.5 dark:border-white/10">
    <VButton type="icon" size="sm" variant="ghost" color="gray" :title="translate('scriptStudio.editName')" :aria-label="translate('scriptStudio.editName')" @click="emit('rename')">
      <VIcon name="edit" :size="16" />
    </VButton>
    <span class="w-44 truncate font-mono text-sm font-medium" :title="props.name">{{ props.name }}</span>

    <div class="ml-auto flex flex-wrap items-center gap-2">
      <span v-if="!props.isVmAvailable" class="rounded bg-red-main/10 px-2 py-0.5 text-xs text-red-main" :title="translate('scriptStudio.vmUnavailableHint')">
        {{ translate('scriptStudio.vmUnavailable') }}
      </span>

      <VButton size="sm" color="blue" variant="soft" :disabled="props.isBusy || !props.isVmAvailable || !props.isDirty" :title="props.isDirty ? translate('save') : translate('scriptStudio.noChanges')" :aria-label="props.isDirty ? translate('save') : translate('scriptStudio.noChanges')" @click="emit('save')">
        <VIcon name="save" :size="14" />
        {{ translate('save') }}
      </VButton>

      <VButton
        type="icon"
        size="sm"
        :variant="props.isSettingsOpen ? 'soft' : 'ghost'"
        color="gray"
        :title="translate('scriptStudio.settings')"
        :aria-label="translate('scriptStudio.settings')"
        @click="emit('toggle-settings')"
      >
        <VIcon name="settings" :size="17" />
      </VButton>

      <VDropdown right="0">
        <template #activator="{ on }">
          <VButton type="icon" size="sm" variant="ghost" color="gray" :disabled="props.isBusy" :title="translate('scriptStudio.more')" :aria-label="translate('scriptStudio.more')" @click="on.click">
            <VIcon name="more" :size="16" />
          </VButton>
        </template>
        <template #default="{ hide }">
          <VList :items="menuItems" @click="(item) => onMenu(item, hide)">
            <template #default="{ item }">
              <VIcon :name="item.icon" :size="14" />
              <span class="ms-2">{{ item.name }}</span>
            </template>
          </VList>
        </template>
      </VDropdown>
    </div>

    <slot></slot>
  </div>
</template>
