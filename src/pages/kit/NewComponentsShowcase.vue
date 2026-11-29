<script setup lang="ts">
import { computed, ref } from 'vue';

import KitRow from './KitRow.vue';
import KitSection from './KitSection.vue';

import type { TAlertVariant } from '@/components/ui/alert/types';
import type { TBadgeColor, TBadgeVariant } from '@/components/ui/badge/types';
import type { IFieldListItem, IFieldTypeOption } from '@/components/ui/field-list/types';
import type { IVRadioGroupItem } from '@/components/ui/radio-group/types';
import type { ISegmentedControlItem } from '@/components/ui/segmented-control/types';
import type { TToastVariant } from '@/components/ui/toast/types';

import { useToast } from '@/composables';
import { VAlert, VBadge, VButton, VChip, VColorInput, VCopyButton, VEmptyState, VFieldList, VFileDrop, VHelpPopover, VIcon, VInlineEdit, VNumberStepper, VRadioGroup, VSegmentedControl, VSlider, VSwitch, VTextarea } from '@/components/ui';

/* Switch */
const switchSm = ref(false);
const switchMd = ref(true);
const switchLoading = ref(true);

/* Chip */
const chips = ref([
  { id: 'wifi', label: 'Wi-Fi', icon: 'wifi', selected: true },
  { id: 'mqtt', label: 'MQTT', icon: 'script', selected: false },
  { id: 'http', label: 'HTTP', icon: 'code', selected: true },
]);
const filters = ref([
  { id: 'all', label: 'Все', selected: true },
  { id: 'light', label: 'Свет', selected: false },
  { id: 'socket', label: 'Розетки', selected: false },
]);

const toggleChip = (id: string) => {
  const chip = chips.value.find((item) => item.id === id);

  if (chip) chip.selected = !chip.selected;
};

const toggleFilter = (id: string) => {
  const filter = filters.value.find((item) => item.id === id);

  if (filter) filter.selected = !filter.selected;
};

const removeFilter = (id: string) => {
  filters.value = filters.value.filter((item) => item.id !== id);
};

/* Badge */
const badgeColors: TBadgeColor[] = ['gray', 'cyan', 'green', 'amber', 'red'];
const badgeVariants: TBadgeVariant[] = ['soft', 'outline'];

/* Segmented */
const segValue = ref<string | number>('map');
const segSize = ref<string | number>('1h');
const segItems: ISegmentedControlItem[] = [
  { label: 'Карта', value: 'map' },
  { label: 'Список', value: 'list' },
  { label: 'Таблица', value: 'table' },
];
const segItemsDisabled: ISegmentedControlItem[] = [
  { label: 'День', value: 'day' },
  { label: 'Ночь', value: 'night' },
  { label: 'Авто', value: 'auto', disabled: true },
];
const segSizeItems: ISegmentedControlItem[] = [
  { label: '1 ч', value: '1h' },
  { label: '24 ч', value: '24h' },
  { label: '7 д', value: '7d' },
];

/* Field list */
const fieldTypes: IFieldTypeOption[] = [
  { name: 'Number', value: 'number' },
  { name: 'String', value: 'string' },
  { name: 'Boolean', value: 'boolean' },
  { name: 'Enum', value: 'enum' },
];
const fields = ref<IFieldListItem[]>([
  { id: 1, key: 'temperature', type: 'number', enabled: true },
  { id: 2, key: 'mode', type: 'enum', enabled: true },
  { id: 3, key: 'uptime', type: 'number', enabled: false },
  { id: 4, key: 'label', type: 'string', enabled: true },
]);
let fieldSeq = fields.value.length;

const onFieldToggle = (id: string | number, enabled: boolean) => {
  const field = fields.value.find((item) => item.id === id);

  if (field) field.enabled = enabled;
};

const onFieldRemove = (id: string | number) => {
  fields.value = fields.value.filter((item) => item.id !== id);
};

const onFieldType = (id: string | number, type: string | number) => {
  const field = fields.value.find((item) => item.id === id);

  if (field) field.type = type;
};

const onFieldReorder = (items: IFieldListItem[]) => {
  fields.value = items;
};

const addField = () => {
  fieldSeq += 1;
  fields.value = [...fields.value, { id: fieldSeq, key: `field_${fieldSeq}`, type: 'string', enabled: true }];
};

const fieldListSize = ref<'sm' | 'md'>('md');
const fieldListSizeItems: ISegmentedControlItem[] = [
  { label: 'md', value: 'md' },
  { label: 'sm', value: 'sm' },
];

/* Empty state */
/* Number stepper */
const stepperMd = ref(42);
const stepperSm = ref(3);
const stepperDisabled = ref(50);

/* Inline edit */
const inlineName = ref('Living room');
const inlineEmpty = ref('');
const inlineDisabled = ref('Kitchen');

/* Copy button */
const copyValue = ref('vuesp-demo-7f3a9c21');

/* Alert */
const alertVariants: TAlertVariant[] = ['info', 'success', 'warning', 'error'];
const alertVisible = ref<Record<TAlertVariant, boolean>>({ info: true, success: true, warning: true, error: true });
const alertTexts: Record<TAlertVariant, { title: string; text: string }> = {
  info: { title: 'Info', text: 'Прошивка обновится при следующей перезагрузке.' },
  success: { title: 'Success', text: 'Настройки сохранены и применены.' },
  warning: { title: 'Warning', text: 'Устройство работает от резервного питания.' },
  error: { title: 'Error', text: 'Не удалось подключиться к MQTT-брокеру.' },
};

const anyAlertHidden = computed(() => alertVariants.some((variant) => !alertVisible.value[variant]));

const dismissAlert = (variant: TAlertVariant) => {
  alertVisible.value[variant] = false;
};

const resetAlerts = () => {
  alertVisible.value = { info: true, success: true, warning: true, error: true };
};

/* Textarea */
const textareaText = ref('Короткое описание устройства и его расположения.');
const textareaMono = ref('{\n  "ssid": "Home",\n  "channel": 6\n}');

/* File drop */
const droppedImages = ref<string[]>([]);

const onFilesChange = (files: FileList) => {
  droppedImages.value = Array.from(files).map((file) => file.name);
};

/* Toast */
const toast = useToast();
const toastVariants: TToastVariant[] = ['success', 'error', 'info', 'warning'];
const toastTitles: Record<TToastVariant, string> = {
  success: 'Успех',
  error: 'Ошибка',
  info: 'Инфо',
  warning: 'Предупреждение',
};
const toastColors: Record<TToastVariant, 'green' | 'red' | 'blue' | 'amber'> = {
  success: 'green',
  error: 'red',
  info: 'blue',
  warning: 'amber',
};
const toastApi = { success: toast.success, error: toast.error, info: toast.info, warning: toast.warning };

const showToast = (variant: TToastVariant) => {
  toastApi[variant]({
    title: toastTitles[variant],
    description: 'Уведомление из раздела VToast',
    duration: 3000,
  });
};

/* Slider */
const sliderValue = ref(35);
const sliderDisabled = ref(60);

/* Color input */
const colorValue = ref('#28b7f0');
const colorDisabled = ref('#ff7a45');

/* Radio group */
const radioValue = ref<string | number>('auto');
const radioDirectionValue = ref<string | number>('both');
const radioDisabledValue = ref<string | number>('allow');
const radioItems: IVRadioGroupItem[] = [
  { label: 'Автоматически', value: 'auto', description: 'Устройство само выбирает режим по расписанию.' },
  { label: 'Вручную', value: 'manual', description: 'Режим задаётся командами из интерфейса.' },
  { label: 'Выключено', value: 'off', description: 'Все автоматизации остановлены.' },
];
const radioHorizontalItems: IVRadioGroupItem[] = [
  { label: 'Свет', value: 'light' },
  { label: 'Розетки', value: 'socket' },
  { label: 'Оба', value: 'both' },
];
const radioDisabledItems: IVRadioGroupItem[] = [
  { label: 'Разрешено', value: 'allow' },
  { label: 'Запрещено', value: 'deny', description: 'Недоступно в текущем профиле.' },
];
</script>

<template>
  <div class="space-y-10">
    <KitSection title="VSwitch" description="Размеры sm/md, состояния on/off, disabled и loading, подпись и описание.">
      <div class="space-y-4">
        <KitRow label="sizes">
          <div class="flex flex-wrap items-center gap-6">
            <VSwitch v-model="switchSm" size="sm" label="Small sm" />
            <VSwitch v-model="switchMd" label="Medium md" />
          </div>
        </KitRow>

        <KitRow label="on / off">
          <div class="flex flex-wrap items-center gap-6">
            <VSwitch :model-value="true" label="On" />
            <VSwitch :model-value="false" label="Off" />
          </div>
        </KitRow>

        <KitRow label="states">
          <div class="flex flex-wrap items-center gap-6">
            <VSwitch v-model="switchLoading" loading label="Loading" />
            <VSwitch :model-value="true" disabled label="Disabled on" />
            <VSwitch :model-value="false" disabled label="Disabled off" />
          </div>
        </KitRow>

        <KitRow label="label / description">
          <div class="flex flex-wrap items-center gap-6">
            <VSwitch v-model="switchMd" label="Telemetry" description="Отправлять показания раз в минуту" />
          </div>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VChip" description="Soft и outline, выбранные, съёмные, с иконкой и disabled.">
      <div class="space-y-4">
        <KitRow label="soft / outline">
          <div class="flex flex-wrap items-center gap-2">
            <VChip v-for="chip in chips" :key="chip.id" :selected="chip.selected" @click="toggleChip(chip.id)">
              <template #icon>
                <VIcon :name="chip.icon" :size="14" />
              </template>
              {{ chip.label }}
            </VChip>
          </div>
        </KitRow>

        <KitRow label="selected">
          <div class="flex flex-wrap items-center gap-2">
            <VChip :selected="true" variant="soft">Soft selected</VChip>
            <VChip :selected="true" variant="outline">Outline selected</VChip>
          </div>
        </KitRow>

        <KitRow label="removable">
          <div class="flex flex-wrap items-center gap-2">
            <VChip v-for="filter in filters" :key="filter.id" :selected="filter.selected" removable @click="toggleFilter(filter.id)" @remove="removeFilter(filter.id)">
              {{ filter.label }}
            </VChip>
          </div>
        </KitRow>

        <KitRow label="disabled">
          <div class="flex flex-wrap items-center gap-2">
            <VChip :selected="true" disabled>Disabled selected</VChip>
            <VChip disabled>Disabled</VChip>
          </div>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VBadge" description="Пять цветов, soft/outline и размеры sm/md.">
      <div class="space-y-4">
        <KitRow v-for="variant in badgeVariants" :key="variant" :label="variant">
          <div class="flex flex-wrap items-center gap-2">
            <VBadge v-for="color in badgeColors" :key="color" :color="color" :variant="variant">{{ color }}</VBadge>
          </div>
        </KitRow>

        <KitRow label="sizes">
          <div class="flex flex-wrap items-center gap-2">
            <VBadge color="cyan" size="sm">sm badge</VBadge>
            <VBadge color="cyan" size="md">md badge</VBadge>
            <VBadge color="green" size="md" variant="outline">md outline</VBadge>
          </div>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VSegmentedControl" description="Размеры md/sm, набор элементов и disabled-элемент.">
      <div class="space-y-4">
        <KitRow label="md">
          <div class="flex flex-wrap items-center gap-3">
            <VSegmentedControl v-model="segValue" :items="segItems" />
            <span class="text-xs text-gray-main">value: {{ segValue }}</span>
          </div>
        </KitRow>

        <KitRow label="sm">
          <div class="flex flex-wrap items-center gap-3">
            <VSegmentedControl v-model="segSize" :items="segSizeItems" size="sm" />
            <span class="text-xs text-gray-main">value: {{ segSize }}</span>
          </div>
        </KitRow>

        <KitRow label="disabled">
          <div class="flex flex-wrap items-center gap-3">
            <VSegmentedControl v-model="segValue" :items="segItemsDisabled" />
            <span class="text-xs text-gray-main">«Авто» недоступен</span>
          </div>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VFieldList + VFieldRow" description="Список полей: toggle, удаление, смена типа, сортировка, размеры sm/md и слот type.">
      <div class="space-y-4">
        <KitRow label="size">
          <div class="flex flex-wrap items-center gap-3">
            <VSegmentedControl v-model="fieldListSize" :items="fieldListSizeItems" size="sm" />
            <span class="text-xs text-gray-main">value: {{ fieldListSize }}</span>
          </div>
        </KitRow>

        <VFieldList
          :items="fields"
          :types="fieldTypes"
          :size="fieldListSize"
          draggable
          @toggle="onFieldToggle"
          @remove="onFieldRemove"
          @update:type="onFieldType"
          @reorder="onFieldReorder"
        >
          <template #add>
            <VButton color="cyan" variant="outline" size="sm" @click="addField">
              <VIcon name="add" :size="16" />
              Добавить поле
            </VButton>
          </template>
        </VFieldList>

        <KitRow label="слот type">
          <VFieldList :items="fields.slice(0, 2)" :types="fieldTypes" size="sm" @update:type="onFieldType">
            <template #type="{ type: currentType, types: typeOptions, size: rowSize, disabled: rowDisabled, onChange: onTypeChange }">
              <button
                type="button"
                :disabled="rowDisabled"
                class="flex h-9 w-full items-center justify-between rounded-md border border-gray-light-10/70 px-2 text-left transition-colors not-disabled:hover:border-cyan-main/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/15"
                @click="onTypeChange(typeOptions[(typeOptions.findIndex((item) => item.value === currentType) + 1) % typeOptions.length])"
              >
                <VBadge color="cyan" :size="rowSize">{{ typeOptions.find((item) => item.value === currentType)?.name ?? currentType }}</VBadge>
                <VIcon name="refresh" :size="14" class="text-gray-main" />
              </button>
            </template>
          </VFieldList>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VEmptyState" description="Пустое состояние с действием и без.">
      <div class="grid gap-4 md:grid-cols-2">
        <VEmptyState title="Полей пока нет" description="Добавьте первое поле, чтобы начать настройку." icon="list-check">
          <template #action>
            <VButton color="cyan" size="sm" @click="addField">
              <VIcon name="add" :size="16" />
              Добавить поле
            </VButton>
          </template>
        </VEmptyState>

        <VEmptyState title="Нет уведомлений" description="Здесь появятся события устройства." icon="noti" />
      </div>
    </KitSection>

    <KitSection title="VNumberStepper" description="Размеры md/sm и disabled, шаг и границы.">
      <div class="space-y-4">
        <KitRow label="md">
          <div class="flex flex-wrap items-center gap-3">
            <VNumberStepper v-model="stepperMd" :min="0" :max="100" />
            <span class="text-xs text-gray-main">значение: {{ stepperMd }}</span>
          </div>
        </KitRow>

        <KitRow label="sm">
          <div class="flex flex-wrap items-center gap-3">
            <VNumberStepper v-model="stepperSm" size="sm" :min="0" :max="10" :step="1" />
            <span class="text-xs text-gray-main">значение: {{ stepperSm }}</span>
          </div>
        </KitRow>

        <KitRow label="disabled">
          <div class="flex flex-wrap items-center gap-3">
            <VNumberStepper v-model="stepperDisabled" disabled :min="0" :max="100" />
          </div>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VInlineEdit" description="Значение, пустое состояние и disabled. Enter — сохранить, Esc — отмена.">
      <div class="grid gap-4 md:grid-cols-3">
        <div class="glass-inset rounded-md px-2 py-2">
          <p class="px-2 pb-1 text-xs uppercase tracking-wide text-gray-main">value</p>
          <VInlineEdit v-model="inlineName" placeholder="Название" />
          <p class="px-2 pt-1 text-xs text-gray-main">{{ inlineName }}</p>
        </div>

        <div class="glass-inset rounded-md px-2 py-2">
          <p class="px-2 pb-1 text-xs uppercase tracking-wide text-gray-main">empty</p>
          <VInlineEdit v-model="inlineEmpty" placeholder="Без названия" />
          <p class="px-2 pt-1 text-xs text-gray-main">{{ inlineEmpty || '—' }}</p>
        </div>

        <div class="glass-inset rounded-md px-2 py-2">
          <p class="px-2 pb-1 text-xs uppercase tracking-wide text-gray-main">disabled</p>
          <VInlineEdit v-model="inlineDisabled" disabled placeholder="Недоступно" />
          <p class="px-2 pt-1 text-xs text-gray-main">{{ inlineDisabled }}</p>
        </div>
      </div>
    </KitSection>

    <KitSection title="VHelpPopover" description="Подсказка по наведению и клику, а также disabled-состояние.">
      <div class="flex flex-wrap items-center gap-8">
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-dark-30 dark:text-white">Активный</span>
          <VHelpPopover>Поля со значением «—» не отправляются в MQTT.</VHelpPopover>
        </div>

        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-dark-30 dark:text-white">Disabled</span>
          <VHelpPopover disabled>Эта подсказка недоступна.</VHelpPopover>
        </div>
      </div>
    </KitSection>

    <KitSection title="VCopyButton" description="Icon-only и с подписью, размеры, варианты и disabled.">
      <div class="space-y-4">
        <KitRow label="value">
          <code class="rounded-md bg-white/5 px-3 py-2 font-mono text-xs text-gray-dark-30 dark:bg-white/10 dark:text-white">{{ copyValue }}</code>
        </KitRow>

        <KitRow label="icon-only">
          <div class="flex flex-wrap items-center gap-2">
            <VCopyButton :value="copyValue" size="sm" variant="ghost" />
            <VCopyButton :value="copyValue" size="md" />
            <VCopyButton :value="copyValue" size="md" variant="outline" />
            <VCopyButton :value="copyValue" size="md" disabled />
          </div>
        </KitRow>

        <KitRow label="with label">
          <div class="flex flex-wrap items-center gap-2">
            <VCopyButton :value="copyValue" label="Копировать" size="sm" />
            <VCopyButton :value="copyValue" label="Копировать значение" size="md" variant="outline" />
          </div>
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VAlert" description="Четыре варианта, заголовок, закрытие и role=alert у ошибки.">
      <div class="space-y-3">
        <VAlert
          v-for="variant in alertVariants"
          v-show="alertVisible[variant]"
          :key="variant"
          :variant="variant"
          :title="alertTexts[variant].title"
          dismissible
          @dismiss="dismissAlert(variant)"
        >
          {{ alertTexts[variant].text }}
        </VAlert>

        <VButton v-if="anyAlertHidden" color="slate" variant="outline" size="sm" @click="resetAlerts">Вернуть уведомления</VButton>
      </div>
    </KitSection>

    <KitSection title="VTextarea" description="Обычная, mono, rows=3/6, с ошибкой и disabled.">
      <div class="grid gap-4 md:grid-cols-2">
        <VTextarea v-model="textareaText" label="Обычная" placeholder="Описание" :rows="3" />

        <VTextarea v-model="textareaMono" label="Mono" mono :rows="6" />

        <VTextarea v-model="textareaText" label="С ошибкой" :rows="3" error="Текст слишком короткий" />

        <VTextarea v-model="textareaText" label="Disabled" :rows="3" disabled />
      </div>
    </KitSection>

    <KitSection title="VFileDrop" description="Multiple с accept=image/*, список выбранных файлов, удаление и disabled.">
      <div class="space-y-4">
        <KitRow label="multiple / images">
          <div class="space-y-3">
            <VFileDrop multiple accept="image/*" @change="onFilesChange" />
            <p class="text-xs text-gray-main">Файлов: {{ droppedImages.length }}</p>
          </div>
        </KitRow>

        <KitRow label="disabled">
          <VFileDrop accept="image/*" disabled />
        </KitRow>
      </div>
    </KitSection>

    <KitSection title="VToast" description="Четыре варианта через useToast; хост смонтирован глобально в App.">
      <div class="flex flex-wrap gap-2">
        <VButton v-for="variant in toastVariants" :key="variant" :color="toastColors[variant]" variant="soft" @click="showToast(variant)">
          {{ toastTitles[variant] }}
        </VButton>
      </div>
    </KitSection>

    <KitSection title="VSlider" description="Диапазон 0–100, step 5, showValue, размер sm и disabled.">
      <div class="grid gap-6 md:grid-cols-2">
        <VSlider v-model="sliderValue" label="Яркость" :min="0" :max="100" :step="5" show-value />

        <div class="space-y-4">
          <VSlider v-model="sliderValue" size="sm" label="Small" :min="0" :max="100" :step="5" show-value />
          <VSlider v-model="sliderDisabled" label="Disabled" :min="0" :max="100" :step="5" show-value disabled />
        </div>
      </div>
    </KitSection>

    <KitSection title="VColorInput" description="Значение #28b7f0, showHex, disabled.">
      <div class="grid gap-6 md:grid-cols-2">
        <VColorInput v-model="colorValue" label="Цвет" show-hex />
        <VColorInput v-model="colorDisabled" label="Disabled" show-hex disabled />
      </div>
    </KitSection>

    <KitSection title="VRadioGroup" description="Вертикально с описаниями, горизонтально и disabled.">
      <div class="space-y-6">
        <KitRow label="vertical">
          <VRadioGroup v-model="radioValue" :items="radioItems" label="Режим работы" />
        </KitRow>

        <KitRow label="horizontal">
          <VRadioGroup v-model="radioDirectionValue" :items="radioHorizontalItems" direction="horizontal" size="sm" label="Группы" />
        </KitRow>

        <KitRow label="disabled">
          <VRadioGroup v-model="radioDisabledValue" :items="radioDisabledItems" disabled label="Доступ" />
        </KitRow>
      </div>
    </KitSection>
  </div>
</template>
