<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDebounceFn } from '@vueuse/core';

import VAlert from '@/components/ui/alert/VAlert.vue';
import VBadge from '@/components/ui/badge/VBadge.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VDropdown from '@/components/ui/dropdown/VDropdown.vue';
import VEmptyState from '@/components/ui/empty-state/VEmptyState.vue';
import VExpandableList from '@/components/ui/expandable-list/VExpandableList.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import { PORT_MODES as PORT } from './constants';
import type {
  IDeviceServicePin,
  IDeviceServicePinMap,
  IGpioInput,
  IPort,
  IServiceGPIOProps,
} from './types';
import type {
  IGpioFixedListRow,
  IGpioMenuEntry,
  IGpioModeOption,
  IGpioPortListRow,
  TGpioListRow,
} from './gpio/types';
import { GPIO_INTERRUPT_CHANGE, GPIO_MODES, getModeLabel, getPortRole, hasPortSettings } from './gpio/helpers';
import {
  PORT_ROLES,
  getOwnerLabel,
  getRoleLabel,
  getUartName,
  isI2cRole,
  isServicePort,
  isUsbBridgePort,
} from './servicePins';
import {
  buildPortModePatch,
  getPinOrdinaryModeValues,
  getPinServiceModes,
  getServiceModeValue,
  isHiddenReservedReason,
  validateGpioServicePorts,
} from '@/helpers/gpio';
import type { IGpioPortRef, IGpioValidationIssue } from '@/helpers/gpio';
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
const pinMap = computed<IDeviceServicePinMap | undefined>(() => context.pinMap);
const pinInfoMap = computed(() => new Map((pinMap.value?.pins ?? []).map((pin) => [pin.gpio, pin])));

const isI2cEnabled = computed(() => context.features?.i2c !== false && Boolean(pinMap.value?.i2c?.supported));

const usbBridgeChannels = computed(() => {
  const channels = new Set<number>();

  for (const port of ports.value) {
    if (isUsbBridgePort(port) && port.channel > 0) channels.add(port.channel);
  }

  return channels;
});

const usbChannelList = computed(() => [...usbBridgeChannels.value]);

const visiblePorts = computed(() =>
  ports.value.filter((port) => {
    const info = pinInfoMap.value.get(port.gpio);
    return !info || !info.reserved || isServicePort(port);
  }),
);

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

const formatServiceModeLabel = (role: number, channel: number): string => {
  if (role === PORT_ROLES.I2C_SDA) return t('gpio.serviceUi.mode.i2cSda');
  if (role === PORT_ROLES.I2C_SCL) return t('gpio.serviceUi.mode.i2cScl');

  const channelName = getUartName(pinMap.value, channel);

  if (role === PORT_ROLES.UART_RX) return t('gpio.serviceUi.mode.uartRx', { channel: channelName });
  if (role === PORT_ROLES.UART_TX) return t('gpio.serviceUi.mode.uartTx', { channel: channelName });
  if (role === PORT_ROLES.UART_DE) return t('gpio.serviceUi.mode.uartDe', { channel: channelName });

  return getRoleLabel(role, t);
};

const getPortServiceValue = (port: IPort): number =>
  getServiceModeValue(port.role, isI2cRole(port.role) ? 0 : port.channel);

const buildModeItems = (port: IPort): IGpioModeOption[] => {
  const items: IGpioModeOption[] = [];

  for (const mode of getPinOrdinaryModeValues(port, pinMap.value)) {
    const info = GPIO_MODES.find((item) => item.value === mode);
    if (info) items.push({ name: info.name, value: info.value, descriptionKey: info.descriptionKey });
  }

  for (const service of getPinServiceModes(port.gpio, pinMap.value, {
    i2cEnabled: isI2cEnabled.value,
    usbChannels: usbChannelList.value,
  })) {
    items.push({ name: formatServiceModeLabel(service.role, service.channel), value: service.value });
  }

  if (isServicePort(port) && !isUsbBridgePort(port)) {
    const currentValue = getPortServiceValue(port);
    if (!items.some((item) => item.value === currentValue)) {
      items.unshift({
        name: formatServiceModeLabel(port.role, port.channel),
        value: currentValue,
      });
    }
  }

  return items;
};

const getPortModeLabel = (port: IPort, items: IGpioModeOption[]): string => {
  const currentValue = isServicePort(port) ? getPortServiceValue(port) : port.mode || PORT.INPUT;
  const matched = items.find((item) => item.value === currentValue);

  if (matched) return matched.name;
  if (isServicePort(port)) return formatServiceModeLabel(port.role, port.channel);

  return getModeLabel(port) || t('gpio.serviceUi.notSelected');
};

const getSystemUartDirection = (pin: IDeviceServicePin): 'tx' | 'rx' | '' => {
  const match = /\b(TX|RX)\b/i.exec(pin.note ?? '');

  if (match) return match[1].toLowerCase() === 'tx' ? 'tx' : 'rx';
  if (pin.capabilities.includes('uart_tx') && !pin.capabilities.includes('uart_rx')) return 'tx';
  if (pin.capabilities.includes('uart_rx') && !pin.capabilities.includes('uart_tx')) return 'rx';

  return '';
};

const getFixedPinLabel = (pin: IDeviceServicePin): string => {
  if (pin.reason === 'system-uart') {
    const uart = pinMap.value?.uarts.find((item) => item.system);
    const name = uart?.name ?? 'UART0';
    const direction = getSystemUartDirection(pin);

    if (!direction) return name;

    const role = t(direction === 'tx' ? 'gpio.fixed.tx' : 'gpio.fixed.rx');
    return t('gpio.fixed.uart', { name, role });
  }
  if (pin.reason === 'usb') return t('gpio.fixed.usb');
  if (pin.reason === 'rtc') return t('gpio.fixed.rtc');

  return t('gpio.fixed.reserved');
};

const listItems = computed<TGpioListRow[]>(() => {
  const rows: TGpioListRow[] = [];
  const shownGpios = new Set(visiblePorts.value.map((port) => port.gpio));

  for (const port of visiblePorts.value) {
    if (!pinMap.value && !isServicePort(port) && Boolean(port.disabled)) {
      const fixed: IGpioFixedListRow = { kind: 'fixed', gpio: port.gpio, label: t('gpio.disabled') };
      rows.push(fixed);
      continue;
    }

    const modeItems = buildModeItems(port);
    const row: IGpioPortListRow = {
      kind: 'port',
      gpio: port.gpio,
      port,
      modeItems,
      modeLabel: getPortModeLabel(port, modeItems),
    };
    rows.push(row);
  }

  if (pinMap.value) {
    for (const pin of pinMap.value.pins) {
      if (!pin.reserved || isHiddenReservedReason(pin.reason)) continue;
      if (shownGpios.has(pin.gpio)) continue;
      rows.push({ kind: 'fixed', gpio: pin.gpio, label: getFixedPinLabel(pin) });
    }
  }

  return rows.sort((a, b) => a.gpio - b.gpio);
});

const validationIssues = computed(() =>
  validateGpioServicePorts(visiblePorts.value, pinMap.value, {
    i2cEnabled: isI2cEnabled.value,
    usbChannels: usbChannelList.value,
  }),
);

const roleText = (role?: number): string => (role === undefined ? '' : getRoleLabel(role, t));

const targetText = (target?: IGpioPortRef): string => {
  if (!target) return '';

  const role = roleText(target.role);

  if (target.channel && target.channel > 0) {
    const channel = getUartName(pinMap.value, target.channel);
    return role ? `${channel} ${role}` : channel;
  }
  if (role) return role;

  return target.gpio !== undefined ? `GPIO ${target.gpio}` : '';
};

const formatIssue = (issue: IGpioValidationIssue): string => {
  switch (issue.code) {
    case 'i2cPair':
      return t('gpio.serviceUi.errors.i2cPair');
    case 'i2cSamePin':
      return t('gpio.serviceUi.errors.i2cSamePin');
    case 'i2cDuplicate':
      return t('gpio.serviceUi.errors.i2cDuplicate', { role: roleText(issue.role) });
    case 'pinUnavailable':
      return t('gpio.serviceUi.errors.pinUnavailable', {
        gpio: issue.gpio ?? '',
        role: roleText(issue.role),
      });
    case 'pinCapability':
      return t('gpio.serviceUi.errors.pinCapability', {
        gpio: issue.gpio ?? '',
        role: roleText(issue.role),
      });
    case 'pinBusy':
      return t('gpio.serviceUi.errors.pinBusy', {
        gpio: issue.gpio ?? '',
        role: roleText(issue.role),
        target: targetText(issue.target),
      });
    case 'ownerUnsupported':
      return t('gpio.serviceUi.errors.ownerUnsupported', {
        owner: issue.owner !== undefined ? getOwnerLabel(issue.owner, t) : roleText(issue.role),
      });
    case 'uartChannelUnsupported':
      return t('gpio.serviceUi.errors.uartChannelUnsupported', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
      });
    case 'uartChannelBusy':
      return t('gpio.serviceUi.errors.uartChannelBusy', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
      });
    case 'uartTxOnly':
      return t('gpio.serviceUi.errors.uartTxOnly', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
        role: roleText(issue.role),
      });
    case 'uartChannelConflict':
      return t('gpio.serviceUi.errors.uartChannelConflict', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
      });
    case 'uartPair':
      return t('gpio.serviceUi.errors.uartPair', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
      });
    case 'uartSamePin':
      return t('gpio.serviceUi.errors.uartSamePin', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
      });
    case 'uartDuplicateRole':
      return t('gpio.serviceUi.errors.uartDuplicateRole', {
        channel: getUartName(pinMap.value, issue.channel ?? 0),
        role: roleText(issue.role),
      });
    default:
      return '';
  }
};

const validationMessages = computed(() => validationIssues.value.map(formatIssue).filter(Boolean));
const hasServiceErrors = computed(() => validationIssues.value.length > 0);
const canSave = computed(() => isDirty.value && !hasServiceErrors.value);
const saveTitle = computed(() => {
  if (!isDirty.value) return t('gpio.noChanges');
  if (hasServiceErrors.value) return t('gpio.serviceUi.fixErrors');
  return t('save');
});

const totalLabel = computed(() => t('gpio.ports', { count: listItems.value.length }));

const isExpandableRow = (row: TGpioListRow): boolean =>
  row.kind === 'port' && hasPortSettings(row.port, pinMap.value);
const getRowKey = (row: TGpioListRow): number => row.gpio;

const onMode = (port: IPort, value: number) => {
  updatePort(port, buildPortModePatch(port, value));
};

const onInterrupt = (port: IPort, value: number) =>
  updatePort(port, value === GPIO_INTERRUPT_CHANGE ? { interrupt: value } : { interrupt: value, isButton: 0 });

const onIsButton = (port: IPort, value: boolean) => updatePort(port, { isButton: value ? 1 : 0 });
const onDebounce = (port: IPort, value: boolean) => updatePort(port, { debounce: value ? 1 : 0 });

const onInputButton = (input: IGpioInput, value: boolean) => onInputMode?.(input, value);

const onReboot = () => send('REBOOT');

const onSureReboot = () => onDialog({ value: true, message: t('dialog.doRestart'), callback: onReboot });

const onSave = () => {
  if (hasServiceErrors.value) return;

  flushPendingValue();

  const doSave = () => {
    const base = ports.value[0];
    send('PORT', {
      ...(base ?? { gpio: 0 }),
      command: CMD.SAVE,
    });
    isDirty.value = false;
  };

  if (context.gpioRebootsOnSave) {
    // The device reboots itself after a durable save; confirm first, no
    // separate REBOOT command is sent afterwards.
    onDialog({ value: true, message: t('dialog.doRestart'), callback: doSave });
    return;
  }

  doSave();
  onSureReboot();
};

const onRestore = async () => {
  if (!context.onRestore) return;
  const result = (await context.onRestore(PATH_GPIO)) as { state?: unknown } | undefined;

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
    <VCard v-if="listItems.length" variant="glass" padding="none">
      <div class="flex flex-wrap items-center gap-3 border-b border-gray-light-10/70 px-4 py-2.5 dark:border-white/10">
        <div class="flex items-center gap-2">
          <span class="size-2.5 rounded-full bg-cyan-main" />
          <span class="text-sm font-medium">{{ totalLabel }}</span>
        </div>

        <div class="ml-auto flex flex-wrap items-center gap-2">
          <p v-if="isDirty" class="text-xs text-gray-dark-25 dark:text-gray-main">
            {{ t('gpio.applyHint') }}
          </p>

          <VButton
            size="sm"
            color="blue"
            variant="soft"
            :disabled="!canSave"
            :title="saveTitle"
            :aria-label="saveTitle"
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

      <div v-if="validationMessages.length" class="px-4 pt-4">
        <VAlert variant="error">
          <ul class="list-disc pl-4">
            <li v-for="(message, index) in validationMessages" :key="index">{{ message }}</li>
          </ul>
        </VAlert>
      </div>

      <VExpandableList
        v-model="expandedGpio"
        :items="listItems"
        :item-key="getRowKey"
        :expandable="isExpandableRow"
        item-class="border-b border-gray-light-10/60 last:border-b-0 dark:border-white/5"
        details-class="border-t border-gray-light-10/60 bg-gray-light-30/40 px-4 pb-4 pt-4 dark:border-white/5 dark:bg-white/5"
      >
        <template #row="{ item, expanded, toggle, panelId }">
          <GpioPortRow
            v-if="item.kind === 'port'"
            :port="item.port"
            :is-expanded="expanded"
            :panel-id="panelId"
            :t="t"
            :pin-map="pinMap"
            @toggle="toggle"
            @value="onValue"
          />

          <div v-else class="flex flex-wrap items-center gap-2 px-4 py-3">
            <span class="size-2 shrink-0 rounded-full bg-gray-main/30" />
            <span class="truncate font-mono text-sm text-gray-dark-25 dark:text-gray-main">
              GPIO <span class="text-gray-dark-30 dark:text-white">{{ item.gpio }}</span>
            </span>
            <VBadge color="gray" variant="soft" size="sm">{{ item.label }}</VBadge>
          </div>
        </template>

        <template #details="{ item }">
          <GpioPortSettings
            v-if="item.kind === 'port'"
            :port="item.port"
            :t="t"
            :mode-items="item.modeItems"
            :mode-label="item.modeLabel"
            :pin-map="pinMap"
            @mode="onMode"
            @interrupt="onInterrupt"
            @is-button="onIsButton"
            @debounce="onDebounce"
          />
        </template>
      </VExpandableList>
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

    <VEmptyState v-else-if="!listItems.length && !inputs.length" icon="gpio" :title="t('gpio.empty')" :description="t('gpio.emptyHint')" />

    <Teleport to="body">
      <div
        v-if="isDirty"
        class="fixed inset-x-0 bottom-0 z-10 border-t border-gray-light-10/60 bg-white/95 px-4 py-3 backdrop-blur md:hidden dark:border-white/10 dark:bg-night-main/95"
      >
        <div class="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <p class="text-xs text-gray-dark-25 dark:text-gray-main">
            {{ hasServiceErrors ? validationMessages[0] : t('gpio.unsaved') }}
          </p>

          <VButton color="blue" size="sm" :disabled="!canSave" :title="saveTitle" @click="onSave">{{ t('save') }}</VButton>
        </div>
      </div>
    </Teleport>
  </div>
</template>
