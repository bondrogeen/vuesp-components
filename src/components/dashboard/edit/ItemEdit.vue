<template>
  <div class="flex flex-col">
    <div class="flex flex-col md:flex-row gap-6 min-h-72">
      <div class="flex-auto order-1">
        <VTabs class="flex-auto min-h-75" :value="0" :items="tabs">
          <template #tab-0>
            <div class="flex-auto gap-x-2 order-1">
              <VTextField v-model="item.id" label="ID" :error="isFindId ? $t('used') : undefined">
                <template v-if="!isArgs" #icon>
                  <VButton variant="ghost" @click="onCheckId">
                    <VIcon name="search" class="size-5" />
                  </VButton>
                </template>
              </VTextField>

              <VTextField v-model="item.name" label="Name" />

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <VSelect :model-value="item.icon" bottom="0" top="unset" label="Icon" class="mb-6" :items="listIcons" @change="onIcon">
                  <template #item="{ item }">
                    <div class="flex gap-2 items-center">
                      <slot name="icon" :icon="item.value"></slot>

                      <div>{{ item.name }}</div>
                    </div>
                  </template>
                </VSelect>

                <VSelect :model-value="item.type" bottom="0" top="unset" label="Type" :items="listDashboard" @change="onType" />
              </div>
            </div>
          </template>

          <template #tab-1>
            <div class="flex flex-col gap-4">
              <VTextWrapper :active="Boolean(item.args.length)" :disabled="isArgsDisabled" label="Arguments" @icon="dialog = true">
                <div class="flex gap-2 flex-wrap flex-auto px-2 py-1">
                  <div v-for="(arg, i) of item.args" :key="arg" class="flex items-center rounded-full bg-gray-light-10 dark:bg-gray-dark-40/50 px-2 py-1 text-xs">
                    <div class="relative group">
                      <span class="select-none">{{ arg }}</span>
                    </div>

                    <button v-if="i ? true : Boolean(item.args.length < 2)" class="ms-1 shrink-0 cursor-pointer text-gray-main transition hover:text-rose-500" @click="onRemoveParams(arg)">
                      <VIcon name="close" class="size-5" />
                    </button>
                  </div>
                </div>
              </VTextWrapper>

              <VFunc
                :value="item.set"
                :args="item.args"
                :prefix="['v']"
                :prefix-titles="[$t('dashboard.newValue')]"
                :argument-title="$t('dashboard.argument')"
                :disabled="!isArgs || isSet"
                label="Set"
                @icon="onFunc('set')"
                @change="onChange('set', $event)"
              />

              <VFunc
                :value="item.get"
                :args="item.args"
                :argument-title="$t('dashboard.argument')"
                :disabled="!isArgs"
                label="Get"
                @icon="onFunc('get')"
                @change="onChange('get', $event)"
              />

              <VFunc
                :value="item.getTo"
                :args="item.args"
                :prefix="['v']"
                :prefix-titles="[$t('dashboard.getResult')]"
                :argument-title="$t('dashboard.argument')"
                :disabled="!isArgs"
                label="GetTo"
                @icon="onFunc('getTo')"
                @change="onChange('getTo', $event)"
              />
            </div>
          </template>

          <template #tab-2>
            <ItemOptions v-bind="item.opts" :value="item.value" :type="item.type" @update="onOptions" />
          </template>
        </VTabs>
      </div>

      <div class="flex justify-center order-0 md:order-1">
        <div class="size-32 shrink-0">
          <slot name="default" :item="item"></slot>
        </div>
      </div>
    </div>

    <div class="flex gap-4 justify-end">
      <VButton class="px-4" color="blue" :disabled="isDisabled" @click="onButton(isNew ? 'add' : 'save')">{{ isNew ? $t('add') : $t('save') }}</VButton>

      <VButton class="px-4" color="red" variant="outline" @click="onButton('remove')">{{ $t('remove') }}</VButton>
    </div>

    <VDialog v-if="dialog" size="md" :title="$t('select')" @close="dialog = false">
      <div class="relative min-h-52 max-h-100dvh overflow-auto scrollbar">
        <VListObject :items="object" :onlyValue="!isArgs" @click="onAddParams" />
      </div>
    </VDialog>
  </div>
</template>

<script setup lang="ts">
import VIcon from '@/components/ui/icon/VIcon.vue';
import type { Ref } from 'vue';
import type { IDashboardItem, IDashboardItemOptions, IListItem, IVListObjectReturnData } from '@/types';
import type { IItemEditProps, IItemEditEmits } from '@/components/dashboard/edit/types';

import { computed, onMounted, ref } from 'vue';

import { clone } from '@/helpers/';

import VButton from '@/components/ui/button/VButton.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';
import VTextWrapper from '@/components/ui/text-field/VTextWrapper.vue';
import VListObject from '@/components/ui/list/VListObject.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';
import VTabs from '@/components/ui/tabs/VTabs.vue';
import VFunc from '@/components/ui/func/VFunc.vue';

import ItemOptions from '@/components/dashboard/edit/ItemOptions.vue';

const { item: data, object, listIcons, listDashboard, items } = defineProps<IItemEditProps>();

const emit = defineEmits<IItemEditEmits>();

const tabs = [{ title: 'Main' }, { title: 'Data' }, { title: 'Options' }];

const item: Ref<IDashboardItem> = ref({
  id: '',
  name: '',
  type: 'button',
  icon: 'bulb',
  value: '',
  args: [],
  set: '',
  get: '',
  getTo: '',
});

const dialog = ref(false);
const isNew = computed(() => Boolean(!data?.id));
const isFindId = computed(() => {
  const id = item.value.id.trim();
  if (!id) return false;
  return items.some((i) => i.id !== data?.id && i.id.trim() === id);
});
const isSet = computed(() => item.value.type === 'info');
const isArgs = computed(() => item.value.args?.length);
const isArgsDisabled = computed(() => item.value.args.length > 3);

const isDisabled = computed(() => {
  if (isFindId.value) return true;
  const { id, args } = item.value;
  return !id || !args.length;
});

const onIcon = ({ value }: IListItem<string>) => (item.value.icon = value as string);

const onType = ({ value }: IListItem<string>) => {
  const type = value as string;
  item.value.type = type;
  delete item.value.opts;
  if (!['button', 'list', 'dimmer'].includes(type)) return;
  if (value === 'button') item.value.opts = {};
  if (value === 'list') item.value.opts = { items: [] };
  if (value === 'dimmer') item.value.opts = { min: 0, max: 255, step: 1 };
};

const onFunc = (key: string) => {
  if (key === 'set') {
    if (item.value.set) {
      delete item.value.set;
    } else {
      item.value.set = 'v';
    }
  }
  if (key === 'get') {
    if (item.value.get) {
      delete item.value.get;
    } else {
      item.value.get = 'a';
    }
  }
  if (key === 'getTo') {
    if (item.value.getTo) {
      delete item.value.getTo;
    } else {
      item.value.getTo = 'v';
    }
  }
};

const onButton = (key: string) => emit('button', key, item.value);
const onRemoveParams = (value: string) => (item.value.args = item.value.args.filter((i: string) => i !== value));

const onAddParams = ({ path }: IVListObjectReturnData) => {
  if (!item.value.args.length && !item.value.id) item.value.id = path;
  item.value.args.push(path);
  dialog.value = false;
};

const onChange = <K extends keyof IDashboardItem>(event: K, value: string) => {
  if (event === 'set') item.value.set = value;
  if (event === 'get') item.value.get = value;
  if (event === 'getTo') item.value.getTo = value;
  if (!value) delete item.value[event];
};

const onCheckId = () => {
  dialog.value = true;
};

const onOptions = <K extends keyof IDashboardItemOptions>(key: K, value: IDashboardItemOptions[K]) => {
  if (!item.value.opts) item.value.opts = {};
  item.value.opts[key] = value;
  if (key === 'disabled' && !value) delete item.value.opts[key];
};

onMounted(() => {
  if (data?.id) item.value = clone(data);
});
</script>
