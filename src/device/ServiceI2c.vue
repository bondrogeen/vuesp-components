<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import type { IModulePinBadge } from '@/components/module';
import ModuleHeader from '@/components/module/ModuleHeader.vue';
import ModulePinBadges from '@/components/module/ModulePinBadges.vue';
import VAlert from '@/components/ui/alert/VAlert.vue';
import VBadge from '@/components/ui/badge/VBadge.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VLoader from '@/components/ui/loader/VLoader.vue';
import VNumberStepper from '@/components/ui/number-stepper/VNumberStepper.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';
import {
  I2C_ADDRESS_MAX,
  I2C_ADDRESS_MIN,
  I2C_DATA_SIZE,
  I2C_KHZ_DEFAULT,
  I2C_KHZ_PRESETS,
  I2C_MAX_BYTES,
  I2C_STATUS,
  formatI2cBytes,
  formatI2cHex,
  isI2cKhzValid,
  normalizeI2cKhz,
  parseI2cHexBytes,
  parseI2cNumber,
} from '@/helpers';
import type { IListItem } from '@/types';
import type { II2cDevice, II2cReadResult, II2cScanResult, II2cWriteResult, IParsedI2cRequest } from './i2c/types';
import { resolveServiceI2c } from './servicePins';
import type { II2c, IServiceI2cProps } from './types';

const { context } = defineProps<IServiceI2cProps>();

const MAX_REGISTER = 0xff;

const STATUS_LOCALE_KEYS: Record<number, string> = {
  [I2C_STATUS.INVALID]: 'i2c.invalid',
  [I2C_STATUS.BUSY]: 'i2c.busy',
  [I2C_STATUS.NACK]: 'i2c.nack',
  [I2C_STATUS.IO]: 'i2c.io',
};

const t = context.t;
const CMD = context.enums.CMD ?? {};

const settingsOpen = ref(false);

const isScanning = ref(false);
const scanError = ref('');
const scanResult = ref<II2cScanResult | null>(null);

const addressInput = ref('');
const registerInput = ref('');
const length = ref(1);
const dataInput = ref('');

const isReadBusy = ref(false);
const readError = ref('');
const readResult = ref<II2cReadResult | null>(null);

const isWriteBusy = ref(false);
const writeError = ref('');
const writeResult = ref<II2cWriteResult | null>(null);

const frequencyKhz = ref<number>(I2C_KHZ_DEFAULT);
const frequencyBefore = ref<number>(I2C_KHZ_DEFAULT);
const isFrequencyBusy = ref(false);
const frequencyError = ref('');

const readFrequency = (value: unknown): number => {
  const khz = normalizeI2cKhz(Number(value));
  return isI2cKhzValid(khz) ? khz : I2C_KHZ_DEFAULT;
};

const ports = computed(() => Object.values(context.main.ports ?? {}));
const pins = computed(() => resolveServiceI2c(ports.value));
const isConfigured = computed(() => pins.value.isConfigured);
const statusDotClass = computed(() => (isConfigured.value ? 'bg-green-main' : 'bg-amber-main'));
const statusText = computed(() => (isConfigured.value ? t('i2c.bus') : t('i2c.notConfigured')));
const pinBadges = computed<IModulePinBadge[]>(() => {
  if (!pins.value.isConfigured) return [];

  const items: IModulePinBadge[] = [];
  if (pins.value.sda !== null) {
    items.push({ key: 'sda', label: `${t('module.sda')} GPIO${pins.value.sda}`, color: 'green', variant: 'outline' });
  }
  if (pins.value.scl !== null) {
    items.push({ key: 'scl', label: `${t('module.scl')} GPIO${pins.value.scl}`, color: 'amber', variant: 'outline' });
  }
  return items;
});
const frequencyLabel = computed(() => `${frequencyKhz.value} ${t('i2c.khz')}`);
const frequencyItems = computed<IListItem<number>[]>(() =>
  I2C_KHZ_PRESETS.map((value) => ({ name: `${value} ${t('i2c.khz')}`, value })),
);

const elapsedMs = computed(() => scanResult.value?.elapsedMs ?? 0);
const devices = computed<II2cDevice[]>(() => scanResult.value?.devices ?? []);
const deviceHex = (device: II2cDevice): string => device.hex || formatI2cHex(device.address);

const statusError = (status: number): string => t(STATUS_LOCALE_KEYS[status] ?? 'i2c.error');

const buildRequest = (
  command: number,
  address: number,
  register: number | null,
  bytes: number[],
  frequency = frequencyKhz.value,
): II2c => ({
  key: context.enums.KEY?.I2C ?? 0,
  command,
  status: 0,
  address,
  reg: register ?? 0,
  flags: register !== null ? 1 : 0,
  length: bytes.length,
  reserved: 0,
  elapsed: 0,
  data: Array.from({ length: I2C_DATA_SIZE }, (_, index) => bytes[index] ?? 0),
  frequencyKhz: frequency,
});

const parseAddressAndRegister = (): IParsedI2cRequest | null => {
  const address = parseI2cNumber(addressInput.value);
  if (address === null || address < I2C_ADDRESS_MIN || address > I2C_ADDRESS_MAX) return null;

  let register: number | null = null;
  const registerText = registerInput.value.trim();
  if (registerText !== '') {
    const parsed = parseI2cNumber(registerText);
    if (parsed === null || parsed > MAX_REGISTER) return null;
    register = parsed;
  }

  return { address, register };
};

const applyState = (state: II2c | undefined): void => {
  if (!state || !state.command) return;

  const data = state.data ?? [];
  const bytes = data.slice(0, Math.min(state.length, data.length));

  if (state.command === CMD.GET) {
    if (state.status === 0 && !isFrequencyBusy.value) {
      const khz = readFrequency(state.frequencyKhz);
      frequencyKhz.value = khz;
      frequencyBefore.value = khz;
      frequencyError.value = '';
    }
    return;
  }

  if (state.command === CMD.SET) {
    isFrequencyBusy.value = false;
    if (state.status !== 0) {
      frequencyKhz.value = frequencyBefore.value;
      frequencyError.value = state.status === 1 ? t('i2c.frequencyError') : statusError(state.status);
      return;
    }

    const khz = readFrequency(state.frequencyKhz);
    frequencyKhz.value = khz;
    frequencyBefore.value = khz;
    frequencyError.value = '';
    return;
  }

  if (state.command === CMD.SCAN) {
    isScanning.value = false;
    if (state.status !== 0) {
      scanError.value = statusError(state.status);
      scanResult.value = null;
      return;
    }

    const found = bytes.map((address) => ({ address, hex: formatI2cHex(address) }));
    scanError.value = '';
    scanResult.value = {
      count: found.length,
      elapsedMs: state.elapsed,
      devices: found,
    };
    return;
  }

  if (state.command === CMD.READ) {
    isReadBusy.value = false;
    if (state.status !== 0) {
      readError.value = statusError(state.status);
      return;
    }

    const register = state.flags & 1 ? state.reg : null;
    readResult.value = {
      address: state.address,
      addressHex: formatI2cHex(state.address),
      register,
      registerHex: register !== null ? formatI2cHex(register) : '',
      bytes,
      hexBytes: formatI2cBytes(bytes),
      elapsedMs: state.elapsed,
    };
    return;
  }

  if (state.command === CMD.WRITE) {
    isWriteBusy.value = false;
    if (state.status !== 0) {
      writeError.value = statusError(state.status);
      return;
    }

    const register = state.flags & 1 ? state.reg : null;
    writeResult.value = {
      address: state.address,
      hex: formatI2cHex(state.address),
      register,
      registerHex: register !== null ? formatI2cHex(register) : '',
      written: state.length,
    };
  }
};

watch(() => context.main.i2c, applyState);
watch(
  () => context.main.i2c?.frequencyKhz,
  (value) => {
    if (isFrequencyBusy.value) return;
    const khz = readFrequency(value);
    frequencyKhz.value = khz;
    frequencyBefore.value = khz;
  },
  { immediate: true },
);

context.send('I2C', buildRequest(CMD.GET, 0, null, [], frequencyKhz.value));

const onFrequency = (item: IListItem<number>): void => {
  const value = item.value;
  if (isFrequencyBusy.value || value === frequencyKhz.value) return;

  frequencyBefore.value = frequencyKhz.value;
  frequencyKhz.value = value;
  isFrequencyBusy.value = true;
  frequencyError.value = '';
  context.send('I2C', buildRequest(CMD.SET, 0, null, [], value));
};

const scan = (): void => {
  if (isScanning.value || !isConfigured.value) return;
  scanError.value = '';
  isScanning.value = true;
  context.send('I2C', buildRequest(CMD.SCAN, 0, null, []));
};

const selectDevice = (address: number): void => {
  addressInput.value = formatI2cHex(address);
  readError.value = '';
  readResult.value = null;
  writeError.value = '';
  writeResult.value = null;
};

const read = (): void => {
  if (isReadBusy.value || !isConfigured.value) return;
  readError.value = '';
  readResult.value = null;

  const parsed = parseAddressAndRegister();
  if (!parsed || !Number.isInteger(length.value) || length.value < 1 || length.value > I2C_MAX_BYTES) {
    readError.value = t('i2c.invalid');
    return;
  }

  isReadBusy.value = true;
  context.send(
    'I2C',
    buildRequest(
      CMD.READ,
      parsed.address,
      parsed.register,
      Array.from({ length: length.value }, () => 0),
    ),
  );
};

const write = (): void => {
  if (isWriteBusy.value || !isConfigured.value) return;
  writeError.value = '';
  writeResult.value = null;

  const parsed = parseAddressAndRegister();
  const bytes = parseI2cHexBytes(dataInput.value);
  if (!parsed || !bytes || bytes.length < 1 || bytes.length > I2C_MAX_BYTES) {
    writeError.value = t('i2c.invalid');
    return;
  }

  isWriteBusy.value = true;
  context.send('I2C', buildRequest(CMD.WRITE, parsed.address, parsed.register, bytes));
};
</script>

<template>
  <div class="flex flex-col gap-4">
    <VCard variant="glass" padding="none">
      <ModuleHeader
        :status-dot-class="statusDotClass"
        :status-text="statusText"
        :summary="frequencyLabel"
        :is-settings-open="settingsOpen"
        :settings-label="t('i2c.settings')"
        @toggle-settings="settingsOpen = !settingsOpen"
      >
        <template #actions>
          <VButton
            size="sm"
            color="cyan"
            variant="soft"
            :loading="isScanning"
            :disabled="isScanning || !isConfigured"
            :title="t('i2c.scan')"
            :aria-label="t('i2c.scan')"
            @click="scan"
          >
            <VIcon name="refresh" :size="14" />
            {{ isScanning ? t('i2c.scanning') : t('i2c.scan') }}
          </VButton>
        </template>
      </ModuleHeader>

      <div v-if="!isConfigured" class="border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10">
        <VAlert variant="warning">{{ t('i2c.configureHint') }}</VAlert>
      </div>

      <div v-if="settingsOpen" class="border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10">
        <div class="flex flex-col gap-4">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <VSelect
              size="sm"
              hide-message
              :model-value="frequencyLabel"
              :items="frequencyItems"
              :label="t('i2c.frequency')"
              :disabled="isFrequencyBusy"
              @change="onFrequency"
            />
            <p class="text-xs text-gray-dark-25 dark:text-gray-main sm:col-span-2 sm:self-end sm:pb-2">
              {{ t('i2c.frequencyHint') }}
            </p>
          </div>

          <ModulePinBadges :items="pinBadges" :empty-text="t('i2c.pinsMissing')" />

          <div v-if="frequencyError">
            <VAlert variant="error">{{ frequencyError }}</VAlert>
          </div>
        </div>
      </div>

      <section>
        <div
          class="flex flex-wrap items-center gap-2 border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10"
        >
          <h2 class="text-sm font-semibold">{{ t('i2c.devices') }}</h2>
          <VBadge v-if="scanResult" color="gray" size="sm">{{ devices.length }}</VBadge>
          <span
            v-if="scanResult"
            class="ml-auto text-xs tabular-nums text-gray-dark-25 dark:text-gray-main"
          >
            {{ elapsedMs }} {{ t('i2c.ms') }}
          </span>
        </div>

        <div v-if="scanError" class="px-4 py-3">
          <VAlert variant="error">{{ scanError }}</VAlert>
        </div>

        <div
          v-else-if="isScanning"
          class="flex items-center gap-2 px-4 py-3 text-xs text-gray-dark-25 dark:text-gray-main"
        >
          <VLoader size="sm" />
          <span>{{ t('i2c.scanning') }}</span>
        </div>

        <p
          v-else-if="!scanResult"
          class="px-4 py-3 text-xs text-gray-dark-25 dark:text-gray-main"
        >
          {{ t('i2c.idle') }}
        </p>

        <p
          v-else-if="devices.length === 0"
          class="px-4 py-3 text-xs text-gray-dark-25 dark:text-gray-main"
        >
          {{ t('i2c.empty') }}
        </p>

        <div v-else>
          <div
            class="border-b border-gray-light-10/70 px-4 py-2 text-xs font-medium text-gray-dark-25 dark:border-white/10 dark:text-gray-main"
          >
            {{ t('i2c.address') }}
          </div>

          <div class="divide-y divide-gray-light-10/70 dark:divide-white/10">
            <div
              v-for="device in devices"
              :key="device.address"
              class="flex items-center gap-2 px-4 py-2"
            >
              <VButton
                size="xs"
                color="cyan"
                variant="soft"
                :title="t('i2c.select')"
                :aria-label="t('i2c.select')"
                @click="selectDevice(device.address)"
              >
                {{ deviceHex(device) }}
              </VButton>
              <span class="text-xs tabular-nums text-gray-dark-25 dark:text-gray-main">
                {{ device.address }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section class="border-t border-gray-light-10/70 dark:border-white/10">
        <div
          class="flex flex-wrap items-center gap-2 border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10"
        >
          <h2 class="text-sm font-semibold">{{ t('i2c.registers') }}</h2>
          <span class="text-xs text-gray-dark-25 dark:text-gray-main">{{ t('i2c.rawHint') }}</span>
        </div>

        <div class="space-y-4 p-4">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <VTextField
              v-model="addressInput"
              mono
              size="sm"
              :label="t('i2c.address')"
              placeholder="0x18"
            />
            <VTextField
              v-model="registerInput"
              mono
              size="sm"
              :label="t('i2c.register')"
              :placeholder="t('i2c.registerHint')"
            />
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div class="space-y-1">
              <p class="text-xs text-gray-dark-25 dark:text-gray-main">{{ t('i2c.length') }}</p>
              <VNumberStepper
                v-model="length"
                size="sm"
                :min="1"
                :max="I2C_MAX_BYTES"
                :step="1"
              />
            </div>
            <VTextField
              v-model="dataInput"
              mono
              size="sm"
              :label="t('i2c.data')"
              :placeholder="t('i2c.dataHint')"
            />
          </div>

          <div class="flex flex-wrap gap-2">
            <VButton
              size="sm"
              color="cyan"
              variant="soft"
              :loading="isReadBusy"
              :disabled="isReadBusy || !isConfigured"
              :title="t('i2c.read')"
              :aria-label="t('i2c.read')"
              @click="read"
            >
              <VIcon name="refresh" :size="14" />
              {{ t('i2c.read') }}
            </VButton>
            <VButton
              size="sm"
              color="cyan"
              variant="solid"
              :loading="isWriteBusy"
              :disabled="isWriteBusy || !isConfigured"
              :title="t('i2c.write')"
              :aria-label="t('i2c.write')"
              @click="write"
            >
              <VIcon name="save" :size="14" />
              {{ t('i2c.write') }}
            </VButton>
          </div>

          <div
            v-if="readError || readResult || writeError || writeResult"
            class="space-y-2 rounded-lg bg-gray-dark-40/[0.05] p-3 font-mono text-xs dark:bg-black/35"
          >
            <div v-if="readError" class="text-red-main">{{ readError }}</div>
            <template v-else-if="readResult">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-gray-dark-25 dark:text-gray-main">
                  {{ t('i2c.read') }} · {{ t('i2c.readResult') }}
                </span>
                <VBadge color="cyan" size="sm">{{ readResult.addressHex }}</VBadge>
                <VBadge v-if="readResult.registerHex" color="gray" size="sm">
                  {{ readResult.registerHex }}
                </VBadge>
                <span
                  class="ml-auto tabular-nums text-gray-dark-25 dark:text-gray-main"
                >
                  {{ readResult.elapsedMs }} {{ t('i2c.ms') }}
                </span>
              </div>
              <p class="break-all text-sm text-gray-dark-40 dark:text-gray-light-10">
                {{ readResult.hexBytes || '—' }}
              </p>
            </template>

            <div v-if="writeError" class="text-red-main">{{ writeError }}</div>
            <div v-else-if="writeResult" class="flex flex-wrap items-center gap-2">
              <span class="text-green-main">{{ t('i2c.writeDone') }}</span>
              <VBadge color="green" size="sm">{{ writeResult.hex }}</VBadge>
              <VBadge v-if="writeResult.registerHex" color="gray" size="sm">
                {{ writeResult.registerHex }}
              </VBadge>
              <span class="tabular-nums text-gray-dark-25 dark:text-gray-main">
                {{ writeResult.written }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </VCard>
  </div>
</template>
