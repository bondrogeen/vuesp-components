# Changelog

## 7.1.4 — 2026-12-28

- Compiler `validateAssignmentType` now type-checks `getData` (renamed from `udpData`).

## 7.1.3 — 2026-12-28

### Breaking

- Bytecode container switched to VBC3: magic `VBC3`, `version = 3`, 24-byte
  header (`magic`, `version`, `flags`, `header_size`, sizes/counts, `stack_max`,
  `crc32` at offset 20). The `source_hash` field is removed.
- Old VBC1 and VBC2 containers are no longer read; containers with an
  unsupported magic or version are rejected.
- Removed the dead `CompileOptions.includeSourceMap` option and the djb2 hash
  helper. The decompiler is kept for tests and inspection.

## 7.2.1 — 2026-12-27

### Breaking

- Removed the legacy `resolveI2cPins` helper and `II2cPins` type that parsed
  old/arbitrary service pin and port shapes.
- Removed localStorage block migration (`LEGACY_KEYS`, `legacyBlocks`,
  `clearLegacy`); `deviceStorage` now reads only the current file format
  `{ v: 1, b: [...] }` and returns `[]` when the file is missing or invalid.

## 7.2.0 — 2026-12-27

### Breaking

- Remote event handlers now use one combined statement:
  `subscribe(<peerId>, 'event', (args...) => { ... });`. The peer id is a
  decimal literal in `1..0xFFFFFFFE`, arrow parameters are the event arguments
  only (no leading `peer`), and the form is allowed only at top level.
  Duplicate `(peerId, event)` handlers are rejected.
- Removed the old `on('remote', 'name', (peer, ...) => ...)` form and manual
  `subscribe(peerId, 'name')` / `subscribe(peerId, 'name', filter)` calls;
  they fail with a hint to the combined form. `unsubscribe(...)` remains a
  regular manifest function.
- Bytecode container is VBC2 (`version = 2`): handler table entries are
  11 bytes with a little-endian `peerId` (`0` for local `on(...)` handlers,
  the target peer id for remote handlers). `HandlerEntry.peerId` is exposed.
- Decompiler renders remote handlers as `subscribe(peerId, 'event', (...args) => ...)`
  and hides the generated runtime `subscribe` call; event argument names come
  from the local manifest or the `remoteEvents` cache, otherwise positional
  `param0, param1, ...`.
- Editor adds `subscribe` syntax highlighting/snippet and argument completions
  for peer selection and cached remote event names.

## 7.1.2 — 2026-12-27

### Added

- `ServiceGPIO`: new `gpioRebootsOnSave` context flag asks for confirmation
  before saving and skips the separate `REBOOT` command, because the device
  reboots itself after a durable port save.

### Changed

- `GpioPortSettings`: the debounce toggle is shown only for `CHANGE`
  interrupt inputs.
- `ServiceGPIO`: switching the interrupt away from `CHANGE` resets `isButton`.
- `ScriptStudioPage`: removed the layout-shifting `VAlert`; studio notifications
  now use the global toast host (`useToast`) with auto-dismiss (2500 ms info,
  6000 ms error) and are cleaned up on `clearMessage()` and unmount.
- Creating or renaming a draft script no longer shows the "new script" notice.

## 7.1.1 — 2026-12-27

### Added

- GPIO: debounce toggle in port settings (`gpio.debounce` / `gpio.debounceHint` labels, `debounce` event, `Port.empty` renamed to `Port.debounce`), emitted via `updatePort(port, { debounce: value ? 1 : 0 })`.

### Fixed

- Bytecode editor: the error tooltip is teleported to `body` and positioned
  relative to the error token with viewport clamping, so it no longer shifts
  inside `backdrop-filter` containers.

## 7.1.0 — 2026-12-27

### Added

- Remote event handlers: 3-argument `on('remote', 'name', (peer, ...) => ...)`
  with remote name validation, manifest-aware arity checks and `peer` as the
  first parameter.
- `subscribe`/`unsubscribe` script calls are validated through the generated
  manifest functions.
- Decompiler renders remote handlers with canonical manifest or cached
  `events.list` argument names and positional `peer, param0, ...` fallback.
- Editor highlights and completes the 3-argument `on` form and suggests cached
  remote events and their arguments (`IScriptStudioAdapter.getRemoteEvents`).

## 7.0.0 — 2026-12-23

### Breaking

- `wait()` syntax changed: milliseconds are the default (`wait(1000)`), and
  the unit is an optional string second argument (`wait(2, 's')`, `wait(500, 'ms')`,
  `wait(5, 'm')`, `wait(1, 'h')`). The old suffix form without quotes no longer
  parses. The value must be an integer in `0..0xffffffff`.
- Event handlers use only the arrow form with named parameters:
  `on('event', (param1, param2) => { ... })`. The low-level `on('event')`
  block form with `$eN` slots has been removed.
- `IStorageBrowser` now owns selection and bulk operations:
  `selection`, `selectedFiles`, `toggleSelect`, `selectAll`, `clearSelection`,
  `downloadSelected`, `removeSelected`, `moveSelected` and `listFolders`.

### Added

- `StorageCard`: selection checkboxes, select-all, desktop `Shift`/`Ctrl`/`Cmd`
  clicks, mobile selection mode from the menu, bulk actions panel
  (download/move/delete/clear), native file opening through `browser.open(file)`
  and a folder picker dialog for moving selected items.
- `StorageCard`: file list height is fixed to `60dvh` (min `260px`) with an
  internal scroll container that resets to the top on directory change.
- `StorageMoveDialog`: folder picker that excludes selected folders and their
  descendants.
- Canonical `printer`/`decompiler` output for `wait` is `wait(1000)`.

### Changed

- `BYTECODE_EXAMPLES`, script editor suggestions and docs use the new `wait()`
  syntax.

### Fixed

- `VDropdown`/`VSelect`: the desktop panel is teleported to `body` with fixed
  positioning, so it no longer renders under `VCard`/`.glass-inset` layers.

## 6.6.0 — 2026-12-13

### Added

- `vuesp-components/storage`: opt-in entry with `StorageCard` and
  `StorageFolderDialog` for filesystem and SD card browsers. It stays out of
  the main bundle and of `vuesp-components/components`; import it only on the
  storage page.
- `StorageCard`: breadcrumbs, drag & drop, folder dialog, upload menu,
  `used / total` footer, optional `header-extra` slot and ru/en labels with a
  `labels` override.
- `formatSize` helper: bytes up to GB, while `toByte` still stops at MB.

## 6.5.1 — 2026-12-09

### Fixed

- `VNumberStepper`: pass `size` to `VTextField`; `size="sm"` is now 32 px
  instead of the default 40 px, so compact steppers match small buttons.

## 6.5.0 — 2026-12-09

### Added

- `vuesp-components/widgets`: `WidgetShell`, `WidgetPager`, `WidgetMetric`,
  `WidgetGauge`, `WidgetSparkline`, `WidgetStatus`, `WidgetGrid`, `WidgetHost`
  and `WidgetSettings`.
- Widgets: `WidgetBms`, `WidgetInfo`, `WidgetButton`, `WidgetSwitch`,
  `WidgetChart` and their definitions with fields, defaults and groups.
- Field bindings with `resolveBindings`, `array` fields, format expressions
  (`formatFor`), write expressions (`<field>Set`) and an indicator editor for
  `WidgetInfo`.
- `ISegmentedControlItem.title` for accessible icon/number tabs.

### Changed

- `TBlockMetricGroup` includes `info`; `IBlockField.default` accepts arrays;
  binding helpers are shared via `getFieldBinding` and `setFieldBinding`.

## 6.4.1 — 2026-12-06

### Added

- `ServiceSettings`: `AP+STA` Wi-Fi mode; selecting a scanned network keeps the access point enabled when the device is in AP or AP+STA mode.

## 6.4.0 — 2026-12-06

### Added

- `VExpandableList<T>`: generic expandable list with row/details slots, single
  and multiple expansion, and keyboard/ARIA support.
- `ServiceGPIO`: optional board input channels with a button/switch mode,
  `GpioInputRow`, `GpioInputSettings`, `GpioPortSettings` and `IGpioInput`.

## 6.3.5 — 2026-12-05

### Added

- `inlineMenu` for `ServiceSettings` and `ServiceStorage`, so hosts without a
  shared `#device-slot` target can render the actions inline.

## 6.3.4 — 2026-12-05

### Added

- `vuesp-components/script/core`: bytecode compiler/decompiler/disassembler with a
  host-provided manifest via `configureScriptCore`.
- `vuesp-components/script`: shared `BytecodeEditor` and script studio helpers.

## 6.3.3 — 2026-12-05

### Added

- `ServiceModbus`: shared Modbus RTU page with host-provided map, struct codec,
  protocol enums and message stream.
- `IModbusServiceContext`, `IModbusMap`, `modbusFrame` helpers.

## 6.3.2 — 2026-12-05

### Added

- `ServiceSettings`: shared Wi-Fi/Ethernet/security/discovery/update/system
  settings page.
- `BlockDiagnostics`: shared diagnostics panel.
- `ISettings`, `IDeviceServiceFeatures`, `IScanResult`, `IServiceSettingsProps`,
  message subscription contract for service pages.

## 6.3.1 — 2026-12-05

### Added

- `ServiceStorage`: shared device file manager with upload, download, delete and
  format actions. The host supplies `IDeviceFilesApi` and a file-event stream.
- `IFileEntry`, `IDeviceFilesApi`, `IServiceStorageProps`.

## 6.3.0 — 2026-12-05

### Added

- `vuesp-components/device`: shared device service pages and transport-agnostic context.
- `ServiceGPIO` with the common `IDeviceServiceContext` contract.
- `ServiceSerial` built on the shared `SerialConsole`.
- `IPort`, `ISerialPort`, `IDeviceEnums`, `IDeviceServiceContext` and related types.

### Changed

- GPIO and serial service pages are now reusable by `vuesp` (direct WebSocket)
  and `vuesp-hub` (Socket.IO) without duplicating the page logic.

## 6.2.6 — 2026-12-03

### Changed

- `ModbusPointDialog`: устаревший селект `Variable` заменён на числовое поле `Local` (адрес точки в банке) с подсказкой диапазона и выводом ошибки `errors.local`.
- `IModbusPointModel`: удалено поле `var`, добавлено `local`.
- `IModbusPointDialogProps`: `varItems` заменён на `localMin` и `localMax`.

## 6.2.2 — 2026-11-30

### Fixed

- `VButton`: `to`/`href` всегда рендерятся как `<a href>`; для внутренних `to` используется `router.push`, если роутер доступен (Nuxt и Vue Router). SPA-навигация сохраняется, SSR всегда получает href.

## 6.2.1 — 2026-11-30

### Fixed

- `VButton`: `to` теперь резолвит `NuxtLink` в Nuxt и `RouterLink` в обычном Vue; устранён `<a>` без `href` в SSR.

## 6.0.1 — 2026-11-29

### Fixed

- `ScriptStudioLogs`: bottom corners now follow the card radius — the header is rounded when the log panel is collapsed, and the expanded log area is clipped with the same radius.

## 6.0.0 — 2026-11-28

### Added

- Script studio components from `vuesp`: `ScriptStudioToolbar`, `ScriptStudioTabs`, `ScriptStudioMetrics`, `ScriptStudioActionBar`, `ScriptStudioLogs`, `ScriptDeleteDialog`, `ScriptDetailsDialog`, `ScriptDiscardDialog`, `ScriptRenameDialog`.
- Script helpers: status metadata and dots, script name validation, log formatting, clipboard and file downloads.
- `useScriptStudioLogs` for the script log panel. It accepts an external log list, so the host app keeps its WebSocket source.
- `useI18n` composable for package components that need `$t` in script code.
- `ModbusMapDetails` with `IMapDetails` and `IMapItem` types, shared by device projects.
- `ModbusConnectionCard`, `ModbusProfileToolbar`, `ModbusDeviceList`, `ModbusPointList`, `ModbusVarList`, `ModbusSlaveValueList`, `ModbusMapTable` and the Modbus editor dialogs.

### Removed

- Legacy text ScriptRunner UI: `ScriptEditor`, `ScriptViewDocs`, `ScriptDialog`, the yace plugins, highlighters and editor helpers.
- `fullHighlighter` export.

### Kept

- Suggestion contract (`ISuggestion`, `DEFAULT_SUGGESTIONS`) for the new bytecode studio in `vuesp`.

## 5.4.0 — 2026-11-25

### Added

- `SerialConsole` log filters: direction `All / RX / TX`, case-insensitive regex search and bookmarks with a "bookmarks only" filter — `capabilities.filter`, `capabilities.regex`, `capabilities.bookmarks`.
- `SerialConsole` scenarios: a `delay_ms:command` list (one step per line) that runs with delays, can be stopped, is persisted in `localStorage` and stops on disconnect — `capabilities.scenario`.

## 5.3.4 — 2026-11-25

### Added

- `SerialConsole` escape sequences in text mode: `\xAA`, `\r`, `\n`, `\t`, `\0`, `\\` — `capabilities.escape`.
- `SerialConsole` file sending: pick a local file and write it in 256-byte chunks — `capabilities.file`.
- `SerialConsole` repeat: resend the last payload with a configurable interval (250–5000 ms) — `capabilities.repeat`. Stops on disconnect and on clear.

## 5.3.3 — 2026-11-25

### Added

- `SerialConsole` export menu: log (`.log`), `CSV`, `JSON` and raw RX bytes (`.bin`) — `capabilities.export`.
- `SerialConsole` sessions: the log and counters are saved to IndexedDB and restored after a page reload — `capabilities.session`. Clearing the log removes the saved session.

## 5.3.2 — 2026-11-25

### Added

- `SerialConsole` binary view: a `TEXT | HEX | BIN` switch, bits are shown as groups of 8 (`capabilities.binary`).
- `SerialConsole` byte inspector: click a log line to decode its bytes as `u8`, `i8`, `u16/u32` and `f32` in little and big endian (`capabilities.inspector`).
- Log lines keep a bounded copy of the raw bytes (up to 1024 per frame) for the binary view and the inspector.

## 5.3.1 — 2026-11-25

### Added

- `SerialConsole` settings panel: host settings via `#settings`, built-in `Apply` / `Reset` buttons driven by `dirty` / `onApply` / `onReset` props, and a `#settings-actions` slot to replace them.
- `SerialConsole` extension slots: `#settings-extra`, `#toolbar-extra`, `#footer`.
- `SerialConsole` prop `initialLineEnding` and capability `connection` to hide the connect button when the host owns the port.
- `SerialConsole` follows the host locale through the `locale` prop (board pages switch language together with the rest of the UI).

## 5.3.0 — 2026-11-25

### Added

- `SerialConsole`: ready-made serial terminal block — connection header, RX/TX log with time and counters, text/HEX view, search with highlighting, follow output, clear/copy/download, text and HEX sending, command history, quick commands editor.
- `SerialConsole` display options: text encoding (UTF-8 / CP1251), frame splitting by newline or by idle gap (10–100 ms), pause capture.
- `SerialConsole` is transport-agnostic: pass `start` / `stop` / `send` / `subscribe` callbacks, so the same block works with Web Serial or a device WebSocket.
- `SerialConsole` ships its own `ru`/`en` dictionary (`locale` + `labels` props) and does not require host i18n keys.
- `SerialConsole` slots: `#header-actions` (e.g. baud select) and `#settings` (host port settings).
- `useSerialConsole`: composable with the log state machine, framing, encodings, pause buffering, counters and rates; settings persist to `localStorage` when `storageKey` is provided.

## 5.2.2 — 2026-11-24

### Added

- `CardPalette`: dashboard card for choosing a preset or custom color. The disabled state is an empty string, matching the device contract.
- `udp()` and `fade()` suggestions now include a `description` tooltip, so device projects inherit the explanation from the shared package.

### Changed

- `VButton`: the slot wrapper is now `display: contents`, so `flex`, `block`, `gap` and alignment classes on the button apply directly to slotted content. The loading state hides text with `text-transparent` and elements with `opacity-0` while keeping the original size and loader color.
- `CardDimmer`: removed a redundant nested wrapper around the dimmer control.

### Fixed

- The `udp()` suggestion inserted a literal `call(1)` argument and an empty first argument; it now inserts both arguments as placeholders.
- The `if` and `while` suggestion templates used the removed `$v0` variable; they now use `$u0`.

## 5.2.1 — 2026-11-22

### Fixed

- `VPopup`: increased the top padding of the mobile handle and moved the close buttons up so they no longer overlap the handle.

## 5.2.0 — 2026-11-22

### Added

- `VListObject`: optional `canAdd(path)` callback. When it returns false, the add button is hidden for that value while the row stays visible.
- `VSelect`: optional `hideMessage` prop. By default a select now reserves the same message area as `VTextField`; pass `hide-message` for compact rows.

### Changed

- `VListObject`: clicking a scalar row now selects it when the row is addable; object rows still expand/collapse.
- `VListObject`: row separators are positioned relative to their own row and no longer intercept pointer events.

### Fixed

- `ItemEdit`: the `+` buttons for Set / Get / GetTo now open the expression editor. The component listened to `on-icon` while `VFunc` emits `icon`.
- `CardBase`: Edit and Copy buttons in the tile dialog now have `title` and `aria-label`; the decorative background icon no longer blocks clicks.

## 5.1.0 — 2026-11-22

### Added

- Script editor suggestions for the common `fade()` and `http()` functions, so all devices get autocomplete and highlighting without duplicating them in every `suggestions.json`.
- TypeScript-like signatures in the suggestion `detail` line.

## 5.0.1 — 2026-11-21

### Fixed

- Dashboard cards now update when a referenced value (a port, a device field, etc.) appears after the first render. `vuesp-dashboard-core` path resolution no longer returns early through a non-reactive `hasOwnProperty` check for a missing key.

## 5.0.0 — 2026-11-21

### Breaking

`VButton` now has a single `variant` axis without modifiers.

- Removed `invert`.
- Removed `variant="default"`, `variant="white"` and `color="transparent"`.
- `invertedOutline` renamed to `muted`.
- Variants: `solid`, `soft`, `outline`, `ghost`, `muted`, `none`.
- `solid` is now the default variant, `violet` is the default color.
- `white` is now a color: use `variant="solid" color="white"`.
- Replaced `color=""` (unstyled button) with `variant="none"`.

### Added

- `size="xs"` (24 px) for text and icon buttons.
- `VButton`: `title`, `target` and `ghost` variant.
- `VTextField`: `id`, `name`.
- `VFile`: `multiple`, `accept`.
- `VSelect`: `modelValue` is optional (action menus).
- `AppProgress`: `close` emit.

### Fixed

- `VButton` icon buttons no longer depend on a non-existent `variant`.
