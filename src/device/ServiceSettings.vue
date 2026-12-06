<script setup lang="ts">
import type { Ref } from 'vue';

import { computed, ref, nextTick, watch, onUnmounted } from 'vue';
import { required, maxLen, minLen, sameAs, ip, minVal, maxVal } from '@/validate';

import { useForm } from '@/composables';
import type { TValidationSchema } from '@/composables/types';

import { arrToStr, strToArr } from '@/helpers';
import type { IListItem } from '@/types';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VCheckbox from '@/components/ui/checkbox/VCheckbox.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';
import VCard from '@/components/ui/card/VCard.vue';
import BlockScan from '@/components/block/scan/BlockScan.vue';
import BlockService from '@/components/block/service/BlockService.vue';
import BlockUpdate from '@/components/block/update/BlockUpdate.vue';
import type { IScanResult, IServiceSettingsProps } from './types';
import BlockDiagnostics from './BlockDiagnostics.vue';

const { context } = defineProps<IServiceSettingsProps>();

const t = context.t;
const settings = context.settings;
const main = context.main;
const features = context.features;
const onSend = context.send;
const onDialog = context.onDialog ?? (() => undefined);
const list = context.locales;

const LOCALE_NAMES: Record<string, string> = { ru: 'Русский', en: 'English' };
const listLocale = computed(() => list.map((i: string) => ({ name: LOCALE_NAMES[i] ?? i, value: i })));
const onLocale = ({ value }: IListItem<string>) => context.setLocale?.(value);

const listMenu: IListItem<number>[] = [{ name: t('save'), value: 1 }];

const isPass = ref(false);
const isAuthPass = ref(false);
const isDialog = ref(false);

const scanList: Ref<IScanResult[]> = ref([]);

let settingsTimer: ReturnType<typeof setInterval> | null = null;
let infoTimer: ReturnType<typeof setInterval> | null = null;
const stopSettingsRequest = () => {
  if (settingsTimer) clearInterval(settingsTimer);
  if (infoTimer) clearInterval(infoTimer);
  settingsTimer = null;
  infoTimer = null;
};

const isMessage = (key: string, name: string): boolean =>
  key === name || key === String(context.enums.KEY?.[name]);

const onMessage = (key: string, object?: unknown): void => {
  if (isMessage(key, 'SETTINGS')) stopSettingsRequest();
  if (isMessage(key, 'SCAN') && object) scanList.value.push(object as IScanResult);
};

const unsubscribe = context.onMessages?.(onMessage);
onUnmounted(() => unsubscribe?.());

const onInit = (send: (key: string, data?: Record<string, unknown>) => void): void => {
  send('SETTINGS');
  if (features.ethernet) {
    send('INFO');
    if (!infoTimer) infoTimer = setInterval(() => send('INFO'), 2000);
  }
  if (settingsTimer) return;
  let attempts = 0;
  settingsTimer = setInterval(() => {
    attempts += 1;
    if (attempts > 5) return stopSettingsRequest();
    send('SETTINGS');
  }, 2000);
};

onInit(onSend);

const { defineField, handleSubmit } = useForm({
  validationSchema: (values) =>
    ({
      wifiSsid: [required, maxLen(32)],
      wifiPass: values.wifiPass !== '' ? [required, minLen(8), maxLen(32)] : [],
      rePassword: values.wifiPass !== '' ? [required, minLen(8), maxLen(32), sameAs('wifiPass')] : [],
      wifiIp: [ip],
      wifiSubnet: [ip],
      wifiGateway: [ip],
      wifiDns: [ip],
      ethIp: settings.ethDhcp ? [] : [required, ip],
      ethSubnet: settings.ethDhcp ? [] : [required, ip],
      ethGateway: settings.ethDhcp ? [] : [required, ip],
      ethDns: settings.ethDhcp ? [] : [required, ip],
      authLogin: settings.authMode ? [required, maxLen(12)] : [],
      authPass: settings.authMode ? [required, maxLen(12)] : [],
      reAuthPassword: settings.authMode ? [required, maxLen(12), sameAs('authPass')] : [],
      discoveryInterval: settings.discovery ? [required, minVal(5), maxVal(255)] : [],
      discoveryPort: settings.discovery ? [required, minVal(1000), maxVal(65535)] : [],
    }) as TValidationSchema,
});

const [wifiSsid, wifiSsidProps] = defineField<string>('wifiSsid');
const [wifiPass, wifiPassProps] = defineField<string>('wifiPass');
const [rePassword, rePasswordProps] = defineField<string>('rePassword');
const [wifiIp, wifiIpProps] = defineField<string>('wifiIp');
const [wifiSubnet, wifiSubnetProps] = defineField<string>('wifiSubnet');
const [wifiGateway, wifiGatewayProps] = defineField<string>('wifiGateway');
const [wifiDns, wifiDnsProps] = defineField<string>('wifiDns');
const [ethIp, ethIpProps] = defineField<string>('ethIp');
const [ethSubnet, ethSubnetProps] = defineField<string>('ethSubnet');
const [ethGateway, ethGatewayProps] = defineField<string>('ethGateway');
const [ethDns, ethDnsProps] = defineField<string>('ethDns');
const [authLogin, authLoginProps] = defineField<string>('authLogin');
const [authPass, authPassProps] = defineField<string>('authPass');
const [reAuthPassword, reAuthPasswordProps] = defineField<string>('reAuthPassword');
const [discoveryInterval, discoveryIntervalProps] = defineField<string>('discoveryInterval');
const [discoveryPort, discoveryPortProps] = defineField<string>('discoveryPort');

watch(
  settings,
  () => {
    wifiSsid.value = settings.wifiSsid;
    if (settings.wifiPass) wifiPass.value = settings.wifiPass;
    if (settings.wifiPass) rePassword.value = settings.wifiPass;
    wifiIp.value = arrToStr(settings.wifiIp);
    wifiSubnet.value = arrToStr(settings.wifiSubnet);
    wifiGateway.value = arrToStr(settings.wifiGateway);
    wifiDns.value = arrToStr(settings.wifiDns);
    ethIp.value = arrToStr(settings.ethIp);
    ethSubnet.value = arrToStr(settings.ethSubnet);
    ethGateway.value = arrToStr(settings.ethGateway);
    ethDns.value = arrToStr(settings.ethDns);
    authLogin.value = settings.authLogin;
    authPass.value = settings.authPass;
    reAuthPassword.value = settings.authPass;
    discoveryPort.value = `${settings.discoveryPort}`;
    discoveryInterval.value = `${settings.discoveryInterval}`;
  },
  { immediate: true }
);

const onSubmit = handleSubmit((values) => {
  settings.wifiSsid = values.wifiSsid as string;
  settings.wifiPass = values.wifiPass as string;
  settings.wifiIp = strToArr(values.wifiIp as string);
  settings.wifiSubnet = strToArr(values.wifiSubnet as string);
  settings.wifiGateway = strToArr(values.wifiGateway as string);
  settings.wifiDns = strToArr(values.wifiDns as string);
  settings.ethIp = strToArr((values.ethIp as string) || ethIp.value);
  settings.ethSubnet = strToArr((values.ethSubnet as string) || ethSubnet.value);
  settings.ethGateway = strToArr((values.ethGateway as string) || ethGateway.value);
  settings.ethDns = strToArr((values.ethDns as string) || ethDns.value);
  settings.authLogin = values.authLogin as string;
  settings.authPass = values.authPass as string;
  settings.discoveryPort = Number(values.discoveryPort);
  settings.discoveryInterval = Number(values.discoveryInterval);
  onSave();
});

const listWiFi: IListItem<number>[] = [
  { name: t('off'), value: 0 },
  { name: 'STA', value: 1 },
  { name: 'AP', value: 2 },
  { name: 'AP+STA', value: 3 },
];

const getValueListWiFi = (mode: number) => listWiFi.find((i) => i.value === mode)?.name ?? '';

const isWifiDHCP = computed(() => Boolean(settings.wifiDhcp || !settings.wifiMode));
const isWifi = computed(() => Boolean(!settings.wifiMode));
const isAuth = computed(() => Boolean(!settings.authMode));
const isEthDhcp = computed(() => Boolean(settings.ethDhcp));
const ethLink = computed(() => Boolean(main.info?.ethernet));
const ethSpeed = computed(() => (main.info?.ethSpeed ? `${main.info.ethSpeed} Mbps` : '—'));
const ethCurrentIp = computed(() => arrToStr(main.info?.ethIp ?? []));

const onReboot = () => {
  onSend('REBOOT');
};

const onSave = () => {
  onSend('SETTINGS', { ...settings });
  onSureReboot();
};

const onReset = () => {
  settings.version = Math.floor(Math.random() * 65000);
  nextTick(() => {
    onSave();
    onReboot();
  });
};

const onSureReboot = () => onDialog({ value: true, message: t('dialog.doRestart'), callback: onReboot });
const onSureReset = () => onDialog({ value: true, message: t('dialog.doReset'), callback: onReset });

const onMenu = () => {
  onSubmit();
};

const onSelectSsid = ({ ssid = '' }: { ssid?: string }) => {
  // Keep the access point alive when the user picks a network from scan in
  // AP or AP+STA mode; in STA mode stay STA-only.
  settings.wifiMode = settings.wifiMode === 2 || settings.wifiMode === 3 ? 3 : 1;
  settings.wifiSsid = ssid;
  wifiSsid.value = ssid;
  wifiPass.value = '';
  rePassword.value = '';
  const input: HTMLInputElement | null = document.querySelector('#wifiPass input');
  if (input) input.focus();
  onClose();
};

const onClose = () => (isDialog.value = false);

const onScan = () => {
  isDialog.value = true;
  scanList.value = [];
  onSend('SCAN');
};

const onChange = (value: number) => (settings.wifiMode = value);
const onSureOffWifi = ({ value }: IListItem<number>) => {
  const v = value as number;
  return !v ? onDialog({ value: true, message: t('dialog.doReset'), callback: onChange.bind(this, v) }) : onChange(v);
};

const onFlash = async (body: FormData) => {
  const result = await context.onFlash?.(body) as { state?: boolean } | undefined;
  if (result?.state) onDialog({ value: true, title: 'Done', message: 'Reboot...' });
};

const onUpdate = (name: string, files: FormData) => {
  if (!files) return;
  onDialog({
    value: true,
    message: `${t('dialog.doUpdate', { name })}<br/><br/>${t('dialog.saveScripts')}`,
    callback: onFlash.bind(null, files),
  });
};
</script>

<template>
  <div class="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-4">
    <VCard class="xl:col-span-2 2xl:col-span-3" hover>
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-x-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <div class="flex justify-between mb-4 md:col-span-2">
            <h3 class="text-lg font-semibold text-gray-dark-30 dark:text-white/90">Wi-Fi</h3>
          </div>

          <VSelect :model-value="getValueListWiFi(settings.wifiMode)" :label="t('mode')" :items="listWiFi" @change="onSureOffWifi" />

          <VTextField v-model="wifiSsid" v-bind="wifiSsidProps" label="SSID" :disabled="isWifi" @on-icon="onScan">
            <template #icon>
              <VIcon name="search" class="size-4"></VIcon>
            </template>
          </VTextField>

          <VTextField id="wifiPass" v-model="wifiPass" v-bind="wifiPassProps" :label="t('pass')" :disabled="isWifi" :type="isPass ? 'text' : 'password'" @on-icon="isPass = !isPass">
            <template #icon>
              <VIcon name="eye" v-if="isPass" class="size-5"></VIcon>
              <VIcon name="eye-off" v-else class="size-5"></VIcon>
            </template>
          </VTextField>

          <VTextField v-model="rePassword" v-bind="rePasswordProps" :label="t('passRe')" :disabled="isWifi" :type="isPass ? 'text' : 'password'" @on-icon="isPass = !isPass">
            <template #icon>
              <VIcon name="eye" v-if="isPass" class="size-5"></VIcon>
              <VIcon name="eye-off" v-else class="size-5"></VIcon>
            </template>
          </VTextField>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <div class="flex justify-between mb-4 md:col-span-2">
            <h3 class="text-lg font-semibold text-gray-dark-30 dark:text-white/90 mb-0">{{ t('ipSett') }}</h3>

            <div>
              <VCheckbox :model-value="Boolean(settings.wifiDhcp)" @update:model-value="settings.wifiDhcp = $event ? 1 : 0">DHCP</VCheckbox>
            </div>
          </div>

          <VTextField v-model="wifiIp" v-bind="wifiIpProps" label="IP" :disabled="isWifiDHCP" />

          <VTextField v-model="wifiSubnet" v-bind="wifiSubnetProps" :label="t('subnet')" :disabled="isWifiDHCP" />

          <VTextField v-model="wifiGateway" v-bind="wifiGatewayProps" :label="t('gateway')" :disabled="isWifiDHCP" />

          <VTextField v-model="wifiDns" v-bind="wifiDnsProps" label="DNS" :disabled="isWifiDHCP" />
        </div>
      </div>
    </VCard>

    <VCard v-if="features.ethernet" title="Ethernet" hover>
      <template #header>
        <div class="col-span-full flex flex-wrap items-center gap-3">
          <VCheckbox :model-value="Boolean(settings.ethEnabled)" @update:model-value="settings.ethEnabled = $event ? 1 : 0">Ethernet</VCheckbox>
          <VCheckbox :model-value="Boolean(settings.ethDhcp)" :disabled="!settings.ethEnabled" @update:model-value="settings.ethDhcp = $event ? 1 : 0">DHCP</VCheckbox>
          <span class="text-xs font-semibold" :class="ethLink ? 'text-emerald-500' : 'text-amber-500'">
            {{ ethLink ? 'Link up' : 'Link down' }}
          </span>
        </div>
      </template>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <VTextField v-model="ethIp" v-bind="ethIpProps" label="IP" :disabled="isEthDhcp || !settings.ethEnabled" />

        <VTextField v-model="ethSubnet" v-bind="ethSubnetProps" :label="t('subnet')" :disabled="isEthDhcp || !settings.ethEnabled" />

        <VTextField v-model="ethGateway" v-bind="ethGatewayProps" :label="t('gateway')" :disabled="isEthDhcp || !settings.ethEnabled" />

        <VTextField v-model="ethDns" v-bind="ethDnsProps" label="DNS" :disabled="isEthDhcp || !settings.ethEnabled" />
      </div>

      <div class="mt-4 grid grid-cols-2 gap-3 border-t border-gray-light-10 pt-3 text-sm dark:border-white/10">
        <div>
          <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ t('eth.speed') }}</div>
          <div class="mt-1 font-mono">{{ ethSpeed }}</div>
        </div>
        <div>
          <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ t('eth.currentIp') }}</div>
          <div class="mt-1 font-mono">{{ ethCurrentIp }}</div>
        </div>
      </div>
    </VCard>

    <VCard :title="t('security')" hover>
      <template #header>
        <div class="col-span-full">
          <VCheckbox :model-value="Boolean(settings.authMode)" @update:model-value="settings.authMode = $event ? 1 : 0">{{ t('settings.auth') }}</VCheckbox>
        </div>
      </template>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <VTextField v-model="authLogin" v-bind="authLoginProps" :label="t('login')" :disabled="isAuth" />

        <VTextField v-model="authPass" v-bind="authPassProps" :label="t('pass')" class="col-end-2" :type="isAuthPass ? 'text' : 'password'" :disabled="isAuth" @on-icon="isAuthPass = !isAuthPass">
          <template #icon>
            <VIcon name="eye" v-if="isAuthPass" class="size-5"></VIcon>
            <VIcon name="eye-off" v-else class="size-5"></VIcon>
          </template>
        </VTextField>

        <VTextField v-model="reAuthPassword" v-bind="reAuthPasswordProps" :label="t('pass')" :type="isAuthPass ? 'text' : 'password'" :disabled="isAuth" @on-icon="isAuthPass = !isAuthPass">
          <template #icon>
            <VIcon name="eye" v-if="isAuthPass" class="size-5"></VIcon>
            <VIcon name="eye-off" v-else class="size-5"></VIcon>
          </template>
        </VTextField>
      </div>
    </VCard>

    <VCard :title="t('update')" hover>
      <BlockUpdate :t="t" v-slot="{ file }" @update="onUpdate">
        <span>{{ file || t('selectFile') }}</span>
      </BlockUpdate>
    </VCard>

    <VCard :title="t('settings.system')" hover>
      <template #header>
        <button v-if="context.onShowInfo" class="text-gray-main cursor-pointer" @click="context.onShowInfo?.()">
          <VIcon name="info" class="size-5" />
        </button>
      </template>

      <BlockService :t="t" :locale="context.locale ?? 'en'" :locales="listLocale" @locale="onLocale" @reset="onSureReset" @reboot="onSureReboot" />
    </VCard>

    <VCard v-if="features.discovery" :title="`Discovery (UDP)`" hover>
      <template #header>
        <div class="col-span-full">
          <VCheckbox :model-value="Boolean(settings.discovery)" @update:model-value="settings.discovery = $event ? 1 : 0">Discovery</VCheckbox>
        </div>
      </template>

      <VTextField v-model="discoveryPort" v-bind="discoveryPortProps" :label="t('port')" :disabled="!settings.discovery" />

      <VTextField v-model="discoveryInterval" v-bind="discoveryIntervalProps" :label="t('interval')" :disabled="!settings.discovery" />
    </VCard>

    <VCard :title="t('diag.title')" class="xl:col-span-2 2xl:col-span-2" hover>
      <BlockDiagnostics :context="context" />
    </VCard>

    <Teleport v-if="!context.inlineMenu" to="#device-slot">
      <VSelect :items="listMenu" @change="onMenu">
        <template #activator="{ on }">
          <VButton type="icon" @click="on.click">
            <VIcon name="more" class="size-5 rotate-90"></VIcon>
          </VButton>
        </template>
      </VSelect>
    </Teleport>
    <div v-else class="flex justify-end">
      <VSelect :items="listMenu" @change="onMenu">
        <template #activator="{ on }">
          <VButton size="sm" @click="on.click">
            {{ t('save') }}
          </VButton>
        </template>
      </VSelect>
    </div>

    <VDialog v-if="isDialog" :title="t('scan')" @close="onClose">
      <BlockScan :t="t" :items="scanList" @select="onSelectSsid" @scan="onScan" />
    </VDialog>
  </div>
</template>
