# ANMA Energy Dashboards

**Solar, storage, grid and home — one Home Assistant card, seven layouts including legacy analytics.**

Design on [ANMA Energy Platform](https://app.anma-electric.com.ua/), connect your Home Assistant entities and export your layout. [Choose one installation method](#installation) and use `custom:anma-card` for every view.

**Latest release: 0.13.0 · Deye LCD 0.6** · [Download](https://github.com/bobantonbob/lovelace-anma-card/releases/latest) · [Configuration](docs/CONFIGURATION.md) · [Changelog](CHANGELOG.md)

## Cloud Flow · Ukraine Alarm · 0.13.0

![Cloud Flow yellow alert with simulated states](docs/images/air-yellow.png)

**Configure it in the card itself.** In Home Assistant, edit the Cloud Flow card → **Cloud Flow · Connections → Ukraine Alarm → Show alert strip**. Select **Air**, **Air (red)** and **Air (yellow)** for one area, then save. Off by default. [Setup and troubleshooting in English and Ukrainian](docs/UKRAINE_ALARM.md).

**Налаштування прямо в картці.** Відкрийте редагування картки → **Cloud Flow · З’єднання → Ukraine Alarm → Показувати смужку тривоги**. Виберіть сенсори одного регіону й збережіть. Приберіть галочку, щоб сховати смужку. Вимкнення не змінює роботу інтеграції.

![Перемикач і поля сенсорів у редакторі](docs/images/air-settings.png)

![Mobile red alert, simulated](docs/images/air-red.png)

These screenshots use simulated signals. Follow official alerts. Знімки демонстраційні. Стежте за офіційними оповіщеннями.

All dashboards support **General → Card language → Automatic / English / Українська**. Мову кожної картки можна вибрати у розділі **Загальні → Мова картки**.

## Full screen on every dashboard · 0.12.1

Select **⛶** to expand Deye LCD, Energy Advisor, Energy Station, Cloud Flow, Energy flows, Compact metrics or legacy Full System Analytics. Press **Esc** to return. If native fullscreen is blocked, supported browsers expand the card within the tab. Use the same button or Esc to exit.

Hover over or touch the daily power chart to compare solar generation, home demand and forecast in one 15-minute interval. Values are in kW. A dash means there was no reading.

![Advisor interval comparison](docs/images/advisor-hover-0120.png)

## Energy Advisor

![Energy Advisor live view](docs/images/advisor-0120.png)

See how much energy remains above your reserve, compare production with home demand, and spot measurements approaching equipment limits. Start with the [YAML example](examples/advisor.yaml) and [sensor guide](docs/ADVISOR.md). The gallery uses simulated readings.

## Deye LCD 0.6

- Modern dimensional ANMA illustrations for solar, grid, battery, house and settings.
- ANMA dark, light and custom palettes. Pick the LCD background and accent colors visually; the card adapts text for contrast. Classic remains available.
- Colors are saved with the layout and exported to Home Assistant.
- Expanded optional Deye SG0*LP1 Solarman entity profile, additional settings pages, calendar editing, shared communication/TOU controls and a local Grid editing guard.
- Existing 0.9.9 battery icon and navigation fixes, 5 kW selection, fullscreen, history, entity mappings and staged Apply controls are retained.

### Deye LCD appearance

![ANMA LCD, dark palette](docs/images/deye-dark-0120.png)

![ANMA LCD, light palette](docs/images/deye-light-0120.png)

![ANMA LCD, custom blue palette](docs/images/deye-custom-0120.png)

![Classic LCD](docs/images/deye-classic-0120.png)

Open the card editor, choose Deye LCD under Connections, and use **Deye LCD appearance**. In the web studio, expand **Deye LCD appearance and bindings** below the preview. Select ANMA, then dark, light or custom. The custom color pickers also work directly.

<img src="docs/images/deye-light-phone-0120.png" alt="Deye LCD light palette on a 390px phone" width="390">

![Appearance editor](docs/images/deye-appearance-editor-0120.png)

### Settings and Solarman

![Deye LCD settings](docs/images/deye-settings-0120.png)

![Battery settings](docs/images/deye-battery-settings-0120.png)

![Grid settings](docs/images/deye-grid-settings-0120.png)

![Supplementary Solarman settings](docs/images/deye-solarman-settings-0120.png)

Enable the SG0*LP1 profile only for a matching, explicitly configured Solarman integration. The card uses existing Home Assistant entities and services; unbound or unavailable fields remain disabled. Settings are staged until Apply, with HA administrator permission and state readback. The local Grid editing guard is a UI safeguard and does not unlock inverter firmware. The profile is optional; no raw Modbus commands or firmware compatibility claims are supplied by the card.

[Entity mapping guide](docs/DEYE_ENTITY_MAPPING.md) · [Deye LCD documentation](docs/DEYE_LCD.md)

![Deye LCD 0.6 information](docs/images/deye-about-0120.png)

## Current dashboard gallery

Gallery images show the standalone card with synthetic demonstration readings. [Full screenshot gallery](docs/SCREENSHOTS.md)

| View | Purpose |
| --- | --- |
| **Energy Station** | Configurable PV fields, individual batteries, GEN/AUX and appliance groups. |
| **Deye LCD / Power Flow** | Inverter-style display, telemetry, charts and entity-based settings. |
| **Cloud Flow** | Illustrated energy scene, weather and forecasts. |
| **Energy flows** | Flow diagram and system measurements. |
| **Compact metrics** | Essential readings in a concise layout. |
| **Energy Advisor** | Live power, runtime, solar forecast, MPPT, phases and equipment profiles. |
| **Full System Analytics (legacy)** | Flow overview, readings, weather, solar forecast and history. |

### Energy Station

![Energy Station desktop](docs/images/energy-station-0120.png)

<img src="docs/images/energy-station-phone-0120.png" alt="Energy Station phone layout" width="300">

### Cloud Flow

![Cloud Flow desktop](docs/images/cloud-flow-0120.png)

<img src="docs/images/cloud-flow-phone-0120.png" alt="Cloud Flow phone layout" width="390">

<img src="docs/images/cloud-rainy-0120.png" alt="Cloud Flow rain" width="420"> <img src="docs/images/cloud-snowy-0120.png" alt="Cloud Flow snow" width="420">

### Energy flows

![Energy flows desktop](docs/images/overview-0120.png)

<img src="docs/images/overview-phone-0120.png" alt="Energy flows phone layout" width="300">

### Compact metrics

![Compact metrics desktop](docs/images/compact-0120.png)

<img src="docs/images/compact-phone-0120.png" alt="Compact metrics phone layout" width="300">

### Full System Analytics

![Full System Analytics](docs/images/full-0120.png)

<img src="docs/images/full-phone-0120.png" alt="Full System Analytics phone layout" width="300">

## Installation

Choose **one** method for your Home Assistant instance. All layouts use the same `anma-card.js` module. If you already have the card, update it through the method you used originally.

### 1. Home Assistant Marketplace (recommended)

1. Open **Settings → Marketplace** and search for **ANMA Energy Dashboards**.
2. If it is missing, select **Add from link** and paste `https://github.com/bobantonbob/lovelace-anma-card`. Connect GitHub if prompted, choose **Dashboard** if asked, then select **Add**.
3. Open **ANMA Energy Dashboards**, select **Install** and confirm the version. Reload Home Assistant in your browser.
4. If you manage dashboard resources in YAML, use the resource entry shown during installation. Otherwise, check the automatically registered resource before adding anything.

For later updates, open **Settings → Updates**. See the [Home Assistant Marketplace guide](https://www.home-assistant.io/integrations/marketplace/).

### 2. Manual installation from ANMA (no repository connection)

1. Open [ANMA Dashboards](https://app.anma-electric.com.ua/uk/dashboards/), choose a layout and open **Files & Home Assistant**. Select the ANMA custom card export. Download **anma-card.js** or extract it from the full ZIP. Copy your exported card YAML separately.
2. Create the folder `/config/www/anma/` in Home Assistant and copy **anma-card.js** into it. If you just created `www` for the first time, restart Home Assistant.
3. Open **Settings → Dashboards → ⋮ → Resources**. Enable Advanced Mode in your profile if Resources is hidden.
4. Select **Add resource**, enter `/local/anma/anma-card.js?v=0.13.0` for version 0.13.0 and choose **JavaScript module**. Use the version of the file you downloaded. Reload the browser.

You can also download the [standalone JS](https://github.com/bobantonbob/lovelace-anma-card/releases/latest/download/anma-card.js) or [manual ZIP](https://github.com/bobantonbob/lovelace-anma-card/releases/latest/download/anma_dashboard_manual_install.zip) directly. No GitHub account or repository connection is required.

**Manual updates** — replace the file in the same folder and edit the existing resource URL to change `?v=` to the new version. Reload the browser. The exported YAML contains your layout and sensor bindings. Keep it when updating the module.

### 3. HACS (for installations still using HACS)

1. Open **HACS → ⋮ → Custom repositories**.
2. Add `https://github.com/bobantonbob/lovelace-anma-card` under **Dashboard**.
3. Find **ANMA Energy Dashboards**, select **Download** and reload the browser.
4. Check for the JavaScript module `/hacsfiles/lovelace-anma-card/anma-card.js`. Keep any version parameters HACS adds. Use HACS for subsequent updates.

### Add the card to your dashboard

After any of the three methods, open **Edit dashboard → Add card → Manual**. Paste the card YAML exported by ANMA or start with the [Energy Advisor example](examples/advisor.yaml). Replace the example sensor IDs, then save. Every layout uses `type: custom:anma-card`. The `layout.template` field selects the view.

**Still seeing an older version?** Check **Settings → Dashboards → ⋮ → Resources**. Keep one active ANMA Card module. If you switched methods, remove obsolete manual or test resource entries after checking the new one. Leave unrelated cards and your dashboard YAML in place. Hard-refresh the browser.

## Connect your readings

Use existing power entities in W, kW or MW, and energy entities in Wh, kWh or MWh. Configure grid status separately: zero grid power alone does not establish an outage. Choose import/export and charge/discharge sign conventions that match your equipment.

Appliance readings describe their parent group; they are not added to the parent total a second time. Visibility changes the drawing, not the physical wiring. Missing live inputs stay unavailable. Preview examples use synthetic values; the installed card does not substitute those readings for your sensors.

[Configuration](docs/CONFIGURATION.md) · [Three-view dashboard example](examples/three-tab-dashboard.yaml) · [Validation](docs/VALIDATION.md)

## Gallery and compatibility

The new gallery uses current browser captures at desktop and phone widths. Historical release screenshots remain available with their previous release notes in [CHANGELOG.md](CHANGELOG.md).

Modern container-query support is required. Forecast capabilities depend on your weather provider, and history needs recorded Home Assistant data. The platform backend, sensors and device integrations are not installed by this frontend card.

## License

[MIT](LICENSE) · Copyright (c) 2026 Anton Babenko and ANMA contributors.
