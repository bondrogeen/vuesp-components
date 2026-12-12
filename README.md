# Vuesp components

Component library for [Vuesp](https://github.com/bondrogeen/vuesp) - Template for your arduino projects with a web interface.

## Installation

### npm

```bash
npm install vuesp-components
```

### yarn

```bash
yarn add vuesp-components
```

### pnpm

```bash
pnpm add vuesp-components
```

## Widgets

Ready-made widgets live in a separate entry point:

```ts
import { deviceBlockStorage, useBlock } from 'vuesp-components/components';
import { bmsWidgetDefinition, WidgetHost } from 'vuesp-components/widgets';

const block = useBlock(bmsWidgetDefinition, main, { storage: deviceBlockStorage });
```

```vue
<WidgetHost
  :definition="bmsWidgetDefinition"
  :config="block.config"
  :context="block.context"
  :t="$t"
  editable
  @update:config="block.update"
/>
```

`WidgetHost` resolves field bindings, renders the widget and opens its settings.
The BMS widget includes pages, cell/temperature data, format expressions and
write expressions; `WidgetInfo` includes an indicator editor.

## Usage

### Basic Setup

Import the components and styles in your Vue app:

```typescript
import { createApp } from 'vue'
import App from './App.vue'
import vuesp from 'vuesp-components'
import 'vuesp-components/theme.css'

const app = createApp(App)

app.use(vuesp)
app.mount('#app')
```

`theme.css` contains the design tokens and base styles. If you do not build Tailwind yourself, import the compiled styles instead: `import 'vuesp-components/style.css'`.

### Using Components

#### UI Components

```vue
<template>
  <div>
    <VButton variant="soft" color="blue" @click="handleClick">Click me</VButton>
    <VTextField v-model="text" label="Input text" />
    <VSelect :model-value="select" :items="options" />
    <VCheckbox v-model="checked" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const text = ref('')
const selected = ref('')
const checked = ref(false)
const options = [
  { label: 'Option 1', value: 1 },
  { label: 'Option 2', value: 2 },
]

const handleClick = () => {
  console.log('Button clicked')
}
</script>
```

#### Serial console

`SerialConsole` is a ready-made terminal block: connection header, RX/TX log with
time and counters, text/HEX view, search with highlighting, pause, framing by
line or idle gap, UTF-8/CP1251, text and HEX sending, history and quick commands.
It is transport-agnostic: pass `start`, `stop`, `send` and `subscribe` callbacks.

```vue
<template>
  <SerialConsole
    :status="status"
    :port-label="portLabel"
    :transport="transport"
    locale="ru"
    storage-key="my-app:serial"
    :dirty="dirty"
    :on-apply="applySettings"
    :on-reset="resetSettings"
  >
    <template #header-actions>
      <VSelect :model-value="baud" :items="baudItems" hide-message label="Baud rate" @change="onBaud" />
    </template>
    <template #settings>
      <!-- host-specific port settings (parity, stop bits, ...) -->
    </template>
    <template #settings-extra>
      <!-- optional extra blocks -->
    </template>
  </SerialConsole>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SerialConsole, VSelect } from 'vuesp-components/components'
import type { ISerialConsoleTransport, TSerialConsoleStatus } from 'vuesp-components/components'

const status = ref<TSerialConsoleStatus>('disconnected')
const portLabel = ref('')
const dirty = ref(false)

const transport: ISerialConsoleTransport = {
  start: async () => { /* open the port */ },
  stop: async () => { /* close the port */ },
  send: async (bytes) => { /* write bytes, return true on success */ return true },
  subscribe: (onData) => { /* call onData(bytes) for every chunk; return unsubscribe */ return () => {} },
}
</script>
```

The component ships its own `ru`/`en` dictionary (`locale`, or override with
`labels`), so it does not need keys in the host i18n. Available slots:
`#header-actions`, `#settings`, `#settings-actions`, `#settings-extra`,
`#toolbar-extra`, `#footer`.

#### Buttons

`VButton` has two independent axes: `variant` (look) and `color` (palette).

| `variant` | Look |
| --- | --- |
| `solid` | filled with the color (default) |
| `soft` | tinted background |
| `outline` | colored border and text |
| `ghost` | no background, color on hover |
| `muted` | neutral border, color on hover |
| `none` | no styles, for custom classes |

Sizes: `xs`, `sm`, `md`, `lg`, `xl`, and `none` for custom sizing.
Colors: `cyan`, `blue`, `indigo`, `violet`, `purple`, `amber`, `green`, `red`, `slate`, `gray`, `white`.

```vue
<template>
  <div class="flex flex-wrap gap-2">
    <VButton>Save</VButton>
    <VButton variant="soft" color="red">Delete</VButton>
    <VButton variant="outline" color="gray" size="sm">Cancel</VButton>
    <VButton variant="ghost" color="blue" size="xs">More</VButton>
    <VButton variant="muted" color="red">Reset</VButton>

    <VButton type="icon" size="sm" aria-label="Settings" title="Settings">
      <VIcon name="settings" />
    </VButton>
  </div>
</template>
```

#### App Layout Components

```vue
<template>
  <div class="app">
    <AppHeader :changeTheme="toggleTheme" :notifications="notifications" />
    <AppNav :menu="menuItems" :fullPath="route.path" />
    <div class="app-content">
      <RouterView />
    </div>
    <AppNotification ref="notification" />
  </div>
</template>
```

#### Dashboard Components

```vue
<template>
  <div class="dashboard">
    <CardBase label="Temperature" icon="thermometer">
      <CardInput :value="temperature" @input="updateTemp" />
    </CardBase>
    <CardBase label="Status" icon="info">
      <CardButton label="Toggle" @click="toggleStatus" />
    </CardBase>
  </div>
</template>
```

### Composables

```typescript
import { useForms } from 'vuesp-components/composables'

const { formData, submitForm, resetForm } = useForms()
```

### Storage

The file browser is an opt-in entry: it is not re-exported from
`vuesp-components` or `vuesp-components/components`, so applications without a
file manager do not load it.

```vue
<script setup lang="ts">
import { StorageCard } from 'vuesp-components/storage';
</script>

<template>
  <StorageCard :browser="browser" :locale="locale" />
</template>
```

The host owns adapters, HTTP and device state and passes them through the
`IStorageBrowser` contract. Labels are built in for `ru`/`en`; override them
with the `labels` prop. The `header-extra` slot is for application actions such
as the SD bus master switch.

### Helpers

```typescript
import { someHelper } from 'vuesp-components/helpers'
```

### Plugins

```typescript
import { i18nPlugin } from 'vuesp-components/plugins'

app.use(i18nPlugin, {
  locale: 'en',
})
```

## Features

- ✅ Vue 3 with TypeScript support
- ✅ Tailwind CSS styling
- ✅ Fully typed components
- ✅ Accessible UI components
- ✅ Responsive design
- ✅ Dark mode support
- ✅ Dashboard components for IoT interfaces
- ✅ Form utilities and composables
- ✅ i18n integration

## Components

### UI Components
- `VButton` - Button with `solid` / `soft` / `outline` / `ghost` / `muted` / `none` variants
- `VCheckbox` - Checkbox component
- `VTextField` - Text input field
- `VSelect` - Select dropdown
- `VAutocomplete` - Autocomplete input
- `VTable` - Data table
- `VTabs` - Tabs component
- `VAccordion` - Accordion component
- `VDropdown` - Dropdown menu
- `VLoader` - Loading spinner
- `VFile` - File upload
- `VDragDrop` - Drag and drop
- `VExpansion` - Expansion panel
- `VList` - List component

### Script Studio
- Text uses the host i18n keys `scriptStudio.*`; `ScriptStudioLogs` takes the log list as a prop and emits `clear`.
- `ScriptStudioToolbar`, `ScriptStudioTabs`, `ScriptStudioMetrics`, `ScriptStudioActionBar` - script studio shell
- `ScriptStudioLogs` - script log panel with search, pause and export
- `ScriptDeleteDialog`, `ScriptDetailsDialog`, `ScriptDiscardDialog`, `ScriptRenameDialog` - studio dialogs

### Serial Components
- `SerialConsole` - Serial terminal block (log, send, search, framing, counters)

### Modbus Components
- Text uses the host i18n keys `modbus.*`.
- `ModbusConnectionCard`, `ModbusProfileToolbar` - connection and profile controls
- `ModbusDeviceList`, `ModbusPointList`, `ModbusVarList`, `ModbusSlaveValueList` - profile lists
- `ModbusDeviceDialog`, `ModbusPointDialog`, `ModbusVarDialog`, `ModbusSlaveDialog`, `ModbusDeleteDialog` - profile editors
- `ModbusMapTable`, `ModbusMapDetails` - register map and point details

### App Components
- `AppHeader` - Header with theme toggle
- `AppNav` - Navigation menu
- `AppAside` - Sidebar
- `AppNotification` - Toast notifications
- `AppProgress` - Progress bar

### Dashboard Components
- `CardBase` - Base card
- `CardButton` - Button card
- `CardDate` - Date card
- `CardDimmer` - Dimmer control
- `CardInfo` - Info card
- `CardInput` - Input card
- `CardList` - List card
- `CardPalette` - Color palette card
- `ItemEdit` - Edit item component
- `ItemOptions` - Options component

## License

## Theme / Tailwind base

`vuesp-components/style.css` contains the theme **and** component styles.

If a project needs only the design tokens and glass utilities, use the separate entry:

```css
@import 'tailwindcss';
@import 'vuesp-components/theme.css';

@custom-variant dark (&:where(.dark, .dark *));
@source '../src/**/*.{vue,ts}';
```

`theme.css` contains:

- `@theme` tokens: primary/secondary colors, vision palette, shadows, animations;
- accent CSS variables (`--accent-blue`, `--accent-indigo`, …);
- glass utilities: `.glass-inset`, `.glass-header`, `.glass-popover`;
- light/dark body background with the grid pattern.

Important: import `theme.css` **inside the Tailwind entry** (the file that imports `tailwindcss`), not as a separate CSS entry (`css` array or `<link>`). Otherwise Tailwind will not generate utilities from `@theme`.

## Публикация

Автоматически: подними `version` в `package.json`, закоммить и запушь в `master`.
Workflow `.github/workflows/publish.yml` соберёт пакет и опубликует его, если такой
версии ещё нет на npm. Пуши без изменения версии ничего не публикуют — шаг
пропускается.

Для работы нужен секрет репозитория `NPM_TOKEN` — npm-токен с правом публикации
и обходом 2FA (classic **Automation** или granular token с «Bypass 2FA»).
Обычный токен без обхода 2FA не подойдёт: CI не сможет ввести OTP.

Вручную:

```bash
npm version patch --no-git-tag-version   # или minor / major
npm publish
```

`prepublishOnly` пересобирает `dist` перед публикацией, поэтому отдельный
`npm run build` не нужен.

## 1.3.1 (2026-06-22)

- (bondrogeen) Build fixes and documentation updates

## 1.3.0 (2025-10-09)

- (bondrogeen) Minor changes

### 0.0.1 (2024-01-07)

- (bondrogeen) init

## License

The MIT License (MIT)

Copyright (c) 2021-2025, bondrogeen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
