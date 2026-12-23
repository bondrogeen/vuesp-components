<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import SerialConsole from '@/components/serial/SerialConsole.vue';
import VAlert from '@/components/ui/alert/VAlert.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import type { ISerialConsoleTransport, TSerialConsoleStatus } from '@/components/serial/types';
import type { IListItem } from '@/types';
import {
  formatUartChannelLabel,
  getActiveModbusUartChannel,
  isSerialUartActive,
} from '@/helpers';
import {
  getServiceUartChannels,
  getUartName,
  isServiceUartChannelBusy,
  resolveServiceUart,
} from './servicePins';
import type { ISerialPort, IServiceSerialProps } from './types';

const { context } = defineProps<IServiceSerialProps>();

const t = context.t;
const send = context.send;
const CMD = context.enums.CMD ?? {};

interface IConsoleLabels {
  usb: string;
  noPort: string;
}

const onSend = send;

send('SERIALPORT', { command: CMD.GET });
send('MODBUS', { command: CMD.GET });

const rs = computed(() => (context.main.serialport ?? {}) as ISerialPort);

const ports = computed(() => Object.values(context.main.ports ?? {}));
const channels = computed(() => getServiceUartChannels(ports.value));
const modbusChannel = computed(() => getActiveModbusUartChannel(context.main.modbus));
const selectedChannel = ref(0);
const isSerialActive = computed(() => isSerialUartActive(rs.value));
const activeChannel = computed(() => {
  if (channels.value.length === 1) return channels.value[0].channel;
  if (selectedChannel.value > 0 && channels.value.some((item) => item.channel === selectedChannel.value)) {
    return selectedChannel.value;
  }
  return 0;
});
const isChannelBusy = computed(() =>
  isServiceUartChannelBusy(activeChannel.value, modbusChannel.value),
);
const uartPins = computed(() => resolveServiceUart(ports.value, activeChannel.value));
const canConnect = computed(
  () => activeChannel.value > 0 && uartPins.value.isConfigured && !isChannelBusy.value,
);
const channelName = computed(() => {
  if (activeChannel.value <= 0) return t('serial.notSelected');
  const found = channels.value.find((item) => item.channel === activeChannel.value);
  return formatUartChannelLabel(getUartName(context.pinMap, activeChannel.value), found);
});
const channelItems = computed<IListItem<number>[]>(() =>
  channels.value.map((channel) => {
    const name = formatUartChannelLabel(getUartName(context.pinMap, channel.channel), channel);
    const suffix = isServiceUartChannelBusy(channel.channel, modbusChannel.value)
      ? ` · ${t('serial.channelBusyShort')}`
      : '';
    return { name: `${name}${suffix}`, value: channel.channel };
  }),
);
const channelLabel = computed(() => {
  if (activeChannel.value <= 0) return t('serial.notSelected');
  return channelItems.value.find((item) => item.value === activeChannel.value)?.name
    ?? channelName.value;
});
const channelWarning = computed(() => {
  if (!channels.value.length) return t('serial.configurePinsHint');
  if (isChannelBusy.value) return t('serial.channelBusy');
  if (activeChannel.value <= 0) return t('serial.channelNotSelected');
  if (!uartPins.value.isConfigured) return t('serial.channelNotSelected');
  return '';
});

const baud = ref(9600);
const parity = ref(0);
const stopBits = ref(1);

const baudItems: IListItem<number>[] = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200].map((value) => ({
  name: String(value),
  value,
}));
const parityItems: IListItem<number>[] = [
  { name: t('serial.parityNone'), value: 0 },
  { name: 'Even', value: 1 },
  { name: 'Odd', value: 2 },
];
const stopItems: IListItem<number>[] = [
  { name: '1', value: 1 },
  { name: '2', value: 2 },
];

const selectName = <T,>(items: IListItem<T>[], value: T) => items.find((i) => i.value === value)?.name ?? String(value);

watch(
  () => context.main.serialport,
  (value) => {
    if (!value) return;
    baud.value = value.baud;
    parity.value = value.parity;
    stopBits.value = value.stopBits;
    selectedChannel.value = value.channel ?? 0;
  },
  { immediate: true },
);

const applyConfig = (open: boolean) => {
  if (open && !canConnect.value) return;

  onSend('SERIALPORT', {
    command: CMD.SET,
    enabled: open ? 1 : 0,
    baud: baud.value,
    dataBits: 8,
    parity: parity.value,
    stopBits: stopBits.value,
    flags: rs.value.flags,
    rxCount: rs.value.rxCount,
    txCount: rs.value.txCount,
    rxLen: 0,
    txLen: 0,
    rx: Array.from({ length: 128 }, () => 0),
    tx: Array.from({ length: 128 }, () => 0),
    channel: activeChannel.value,
  });
};

const onChannel = ({ value }: IListItem<number>) => {
  if (isSerialActive.value) return;
  if (isServiceUartChannelBusy(value, modbusChannel.value) || value === activeChannel.value) return;
  selectedChannel.value = value;
  applyConfig(false);
};

const onBaud = ({ value }: IListItem<number>) => {
  baud.value = value;
  applyConfig(isSerialActive.value);
};
const onParity = ({ value }: IListItem<number>) => {
  parity.value = value;
  applyConfig(isSerialActive.value);
};
const onStop = ({ value }: IListItem<number>) => {
  stopBits.value = value;
  applyConfig(isSerialActive.value);
};

const listeners = new Set<(bytes: Uint8Array) => void>();
let lastRxCount = 0;

watch(
  () => rs.value.rxCount,
  (count) => {
    const value = rs.value;
    if (!value.rxLen) {
      lastRxCount = count;
      return;
    }
    if (count < lastRxCount) lastRxCount = 0;
    if (count <= lastRxCount) return;

    const bytes = (value.rx || []).slice(0, value.rxLen);
    lastRxCount = count;
    for (const listener of listeners) listener(new Uint8Array(bytes));
  },
);

const transport: ISerialConsoleTransport = {
  start: () => {
    applyConfig(true);
  },
  stop: () => {
    applyConfig(false);
  },
  send: async (value) => {
    if (rs.value.status !== 1) return false;

    const bytes = Array.from(value.slice(0, 128));
    if (!bytes.length) return false;

    onSend('SERIALPORT', {
      ...rs.value,
      command: CMD.WRITE,
      rx: Array.from({ length: 128 }, () => 0),
      rxLen: 0,
      tx: Array.from({ length: 128 }, (_, index) => bytes[index] ?? 0),
      txLen: bytes.length,
    });
    return true;
  },
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

const consoleLocale = computed<'ru' | 'en'>(() => context.locale ?? 'en');

const consoleStatus = computed<TSerialConsoleStatus>(() => {
  if (rs.value.status === 1) return 'connected';
  if (rs.value.status === 2) return 'error';
  return 'disconnected';
});

const parityChar = computed(() => {
  if (rs.value.parity === 1) return 'E';
  if (rs.value.parity === 2) return 'O';
  return 'N';
});

const consolePortLabel = computed(() => `${rs.value.baud} ${rs.value.dataBits || 8}${parityChar.value}${rs.value.stopBits}`);
const consoleLabels: IConsoleLabels = { usb: 'SERIAL', noPort: 'SERIAL' };
</script>

<template>
  <div class="flex flex-col gap-4">
    <SerialConsole
      :status="consoleStatus"
      :locale="consoleLocale"
      :port-label="consolePortLabel"
      :labels="consoleLabels"
      :transport="transport"
      initial-line-ending="crlf"
      :storage-key="context.storageKey ?? 'vuesp:serial'"
      :can-connect="canConnect"
    >
      <template #banner>
        <VAlert v-if="channelWarning" variant="warning">{{ channelWarning }}</VAlert>
      </template>
      <template #header-actions>
        <div class="w-40 shrink-0">
          <VSelect
            size="sm"
            hide-message
            :model-value="selectName(baudItems, baud)"
            :items="baudItems"
            :label="t('serial.baud')"
            :disabled="isSerialActive"
            @change="onBaud"
          />
        </div>
      </template>
      <template #settings>
        <div class="flex flex-col gap-4">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <VSelect
              v-if="channels.length"
              size="sm"
              hide-message
              :model-value="channelLabel"
              :items="channelItems"
              :label="t('serial.channel')"
              :disabled="isSerialActive || channels.length === 1"
              @change="onChannel"
            />
            <VSelect
              size="sm"
              hide-message
              :model-value="selectName(parityItems, parity)"
              :items="parityItems"
              :label="t('serial.parity')"
              :disabled="isSerialActive"
              @change="onParity"
            />
            <VSelect
              size="sm"
              hide-message
              :model-value="selectName(stopItems, stopBits)"
              :items="stopItems"
              :label="t('serial.stopBits')"
              :disabled="isSerialActive"
              @change="onStop"
            />
          </div>
        </div>
      </template>
    </SerialConsole>
  </div>
</template>
