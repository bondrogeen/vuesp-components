<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDebounceFn } from '@vueuse/core';

import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VDropdown from '@/components/ui/dropdown/VDropdown.vue';
import VEmptyState from '@/components/ui/empty-state/VEmptyState.vue';
import VExpandableList from '@/components/ui/expandable-list/VExpandableList.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import type { IGpioInput, IPort, IServiceGPIOProps } from './types';
import type { IGpioMenuEntry } from './gpio/types';
import { getPortRole, hasPortSettings } from './gpio/helpers';
import GpioInputRow from './gpio/GpioInputRow.vue';
import GpioInputSettings from './gpio/GpioInputSettings.vue';
import GpioPortRow from './gpio/GpioPortRow.vue';
import GpioPortSettings from './gpio/GpioPortSettings.vue';

const { context, inputs = [], onInputMode } = defineProps<IServiceGPIOProps>();

const PATH_GPIO = '/tmp/gpio.bin';

const t = context.t;
const send = context.send;
const onDialog = context.onDialog ?? (() => undefined);

const CMD = context.enums.CMD ?? {};

const listMenu: IGpioMenuEntry[] = context.onRestore
  ? [{ name: t('restore'), value: 1, icon: 'refresh' }]
  : [];

const expandedGpio = ref<number | null>(null);
const expandedInput = ref<number | null>(null);
const isDirty = ref(false);

const ports = computed(() => Object.values(context.main.ports ?? {}).sort((a, b) => a.gpio - b.gpio));
const activePorts = computed(() => ports.value.filter((port) => !port.disabled));
const servicePorts = computed(() => ports.value.filter((port) => Boolean(port.disabled)));

const totalLabel = computed(() => t('gpio.ports', { count: ports.value.length }));

const sendValue = (port: IPort, value: number) => send('PORT', { ...port, command: CMD.SET, value });
const pendingValue = ref<{ port: IPort; value: number } | null>(null);
const sendValueDebounced = useDebounceFn(() => {
  const next = pendingValue.value;

  if (!next) return;

  pendingValue.value = null;
  sendValue(next.port, next.value);
}, 500);

const flushPendingValue = () => {
  const next = pendingValue.value;

  if (!next) return;

  pendingValue.value = null;
  sendValue(next.port, next.value);
};

const onValue = (port: IPort, value: number) => {
  const role = getPortRole(port);

  if (role === 'pwm' || role === 'dac') {
    pendingValue.value = { port, value };
    sendValueDebounced();
    return;
  }

  sendValue(port, value);
};

const updatePort = (port: IPort, patch: Partial<IPort>) => {
  const target = context.main.ports[String(port.gpio)];

  if (!target) return;

  Object.assign(target, patch);
  isDirty.value = true;
  send('PORT', { ...target, command: CMD.CHANGE });
};

const onMode = (port: IPort, value: number) => updatePort(port, { mode: value });

const onInterrupt = (port: IPort, value: number) => updatePort(port, { interrupt: value });

const onIsButton = (port: IPort, value: boolean) => updatePort(port, { isButton: value ? 1 : 0 });

const onInputButton = (input: IGpioInput, value: boolean) => onInputMode?.(input, value);

const onReboot = () => send('REBOOT');

const onSureReboot = () => onDialog({ value: true, message: t('dialog.doRestart'), callback: onReboot });

const onSave = () => {
  flushPendingValue();
  send('PORT', { gpio: 0, command: CMD.SAVE });
  isDirty.value = false;
  onSureReboot();
};

const onRestore = async () => {
  if (!context.onRestore) return;
  const result = await context.onRestore(PATH_GPIO) as { state?: unknown } | undefined;

  if (result?.state) onReboot();
};

const onSureRestore = () => onDialog({ value: true, message: t('gpio.restoreConfirm'), callback: onRestore });

const onMenu = (item: IGpioMenuEntry, hide: (event: Event) => void) => {
  hide(new Event('hide'));
  if (item.value === 1) onSureRestore();
};
</script>

<template>
  <div class="max-w-5xl" :class="isDirty ? 'pb-28 md:pb-6' : 'pb-6'">
    <VCard v-if="ports.length" variant="glass" padding="none">
      <div class="flex flex-wrap items-center gap-3 border-b border-gray-light-10/70 px-4 py-2.5 dark:border-white/10">
        <div class="flex items-center gap-2">
          <span class="size-2.5 rounded-full bg-cyan-main" />
          <span class="text-sm font-medium">{{ totalLabel }}</span>
        </div>

        <div class="ml-auto flex flex-wrap items-center gap-2">
          <VButton
            size="sm"
            color="blue"
            variant="soft"
            :disabled="!isDirty"
            :title="isDirty ? t('save') : t('gpio.noChanges')"
            :aria-label="isDirty ? t('save') : t('gpio.noChanges')"
            @click="onSave"
          >
            <VIcon name="save" :size="14" />
            {{ t('save') }}
            <span v-if="isDirty" class="size-2 rounded-full bg-amber-main" />
          </VButton>

          <VDropdown v-if="listMenu.length" right="0">
            <template #activator="{ on }">
              <VButton
                type="icon"
                size="sm"
                variant="ghost"
                color="gray"
                :title="t('gpio.more')"
                :aria-label="t('gpio.more')"
                @click="on.click"
              >
                <VIcon name="more" :size="16" />
              </VButton>
            </template>

            <template #default="{ hide }">
              <VList :items="listMenu" @click="(item) => onMenu(item, hide)">
                <template #default="{ item }">
                  <VIcon :name="item.icon" :size="14" />
                  <span class="ms-2">{{ item.name }}</span>
                </template>
              </VList>
            </template>
          </VDropdown>
        </div>
      </div>

      <VExpandableList
        v-model="expandedGpio"
        :items="activePorts"
        :item-key="(port) => port.gpio"
        :expandable="hasPortSettings"
        item-class="border-b border-gray-light-10/60 last:border-b-0 dark:border-white/5"
        details-class="border-t border-gray-light-10/60 bg-gray-light-30/40 px-4 pb-4 pt-4 dark:border-white/5 dark:bg-white/5"
      >
        <template #row="{ item, expanded, toggle, panelId }">
          <GpioPortRow
            :port="item"
            :is-expanded="expanded"
            :panel-id="panelId"
            :t="t"
            @toggle="toggle"
            @value="onValue"
          />
        </template>

        <template #details="{ item }">
          <GpioPortSettings
            :port="item"
            :t="t"
            @mode="onMode"
            @interrupt="onInterrupt"
            @is-button="onIsButton"
          />
        </template>
      </VExpandableList>

      <template v-if="servicePorts.length">
        <div class="px-4 py-2 text-xs uppercase tracking-wider text-gray-dark-25 dark:text-gray-main">
          {{ t('gpio.service') }}
        </div>

        <VExpandableList
          :items="servicePorts"
          :item-key="(port) => port.gpio"
          :expandable="() => false"
          :model-value="null"
          item-class="border-b border-gray-light-10/60 last:border-b-0 dark:border-white/5"
        >
          <template #row="{ item, expanded, toggle, panelId }">
            <GpioPortRow
              :port="item"
              :is-expanded="expanded"
              :panel-id="panelId"
              :t="t"
              @toggle="toggle"
              @value="onValue"
            />
          </template>
        </VExpandableList>
      </template>
    </VCard>

    <VCard v-if="inputs.length" variant="glass" padding="none" class="mt-4">
      <div class="flex flex-wrap items-center gap-3 border-b border-gray-light-10/70 px-4 py-2.5 dark:border-white/10">
        <div class="flex items-center gap-2">
          <span class="size-2.5 rounded-full bg-cyan-main" />
          <span class="text-sm font-medium">{{ t('gpio.inputs') }}</span>
        </div>
        <span class="text-xs text-gray-dark-25 dark:text-gray-main">{{ inputs.length }}</span>
      </div>

      <VExpandableList
        v-model="expandedInput"
        :items="inputs"
        :item-key="(input) => input.index"
        item-class="border-b border-gray-light-10/60 last:border-b-0 dark:border-white/5"
        details-class="border-t border-gray-light-10/60 bg-gray-light-30/40 px-4 pb-4 pt-4 dark:border-white/5 dark:bg-white/5"
      >
        <template #row="{ item, expanded, toggle, panelId }">
          <GpioInputRow
            :input="item"
            :is-expanded="expanded"
            :panel-id="panelId"
            :t="t"
            @toggle="toggle"
          />
        </template>

        <template #details="{ item }">
          <GpioInputSettings :input="item" :t="t" @is-button="onInputButton" />
        </template>
      </VExpandableList>
    </VCard>

    <VEmptyState v-else-if="!ports.length" icon="gpio" :title="t('gpio.empty')" :description="t('gpio.emptyHint')" />

    <Teleport to="body">
      <div
        v-if="isDirty"
        class="fixed inset-x-0 bottom-0 z-10 border-t border-gray-light-10/60 bg-white/95 px-4 py-3 backdrop-blur md:hidden dark:border-white/10 dark:bg-night-main/95"
      >
        <div class="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <p class="text-xs text-gray-dark-25 dark:text-gray-main">{{ t('gpio.unsaved') }}</p>

          <VButton color="blue" size="sm" @click="onSave">{{ t('save') }}</VButton>
        </div>
      </div>
    </Teleport>
  </div>
</template>
