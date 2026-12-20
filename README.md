# ANMA Energy Dashboards

**Solar, storage, grid and home — one Home Assistant card, seven layouts including legacy analytics.**

Design on [ANMA Energy Platform](https://app.anma-electric.com.ua/), connect your Home Assistant entities and export your layout. Install one HACS package and use `custom:anma-card` for every view.

**Latest release: 0.11.0 · Deye LCD 0.6** · [Download](https://github.com/bobantonbob/lovelace-anma-card/releases/latest) · [Configuration](docs/CONFIGURATION.md) · [Changelog](CHANGELOG.md)

## New in 0.11.0 — Energy Advisor

![Energy Advisor live view](docs/images/advisor-0110.png)

See how much energy remains above your reserve, compare production with home demand, and spot measurements approaching equipment limits. Start with the [YAML example](examples/advisor.yaml) and [sensor guide](docs/ADVISOR.md). The gallery uses simulated readings.

## Deye LCD 0.6

- Modern dimensional ANMA illustrations for solar, grid, battery, house and settings.
- ANMA dark, light and custom palettes. Pick the LCD background and accent colors visually; the card adapts text for contrast. Classic remains available.
- Colors are saved with the layout and exported to Home Assistant.
- Expanded optional Deye SG0*LP1 Solarman entity profile, additional settings pages, calendar editing, shared communication/TOU controls and a local Grid editing guard.
- Existing 0.9.9 battery icon and navigation fixes, 5 kW selection, fullscreen, history, entity mappings and staged Apply controls are retained.

### Deye LCD appearance

![ANMA LCD, dark palette](docs/images/deye-dark-0110.png)

![ANMA LCD, light palette](docs/images/deye-light-0110.png)

![ANMA LCD, custom blue palette](docs/images/deye-custom-0110.png)

![Classic LCD](docs/images/deye-classic-0110.png)

Open the card editor, choose Deye LCD under Connections, and use **Deye LCD appearance**. In the web studio, expand **Deye LCD appearance and bindings** below the preview. Select ANMA, then dark, light or custom. The custom color pickers also work directly.

<img src="docs/images/deye-light-phone-0110.png" alt="Deye LCD light palette on a 390px phone" width="390">

![Appearance editor](docs/images/deye-appearance-editor-0110.png)

### Settings and Solarman

![Deye LCD settings](docs/images/deye-settings-0110.png)

![Battery settings](docs/images/deye-battery-settings-0110.png)

![Grid settings](docs/images/deye-grid-settings-0110.png)

![Supplementary Solarman settings](docs/images/deye-solarman-settings-0110.png)

Enable the SG0*LP1 profile only for a matching, explicitly configured Solarman integration. The card uses existing Home Assistant entities and services; unbound or unavailable fields remain disabled. Settings are staged until Apply, with HA administrator permission and state readback. The local Grid editing guard is a UI safeguard and does not unlock inverter firmware. The profile is optional; no raw Modbus commands or firmware compatibility claims are supplied by the card.

[Entity mapping guide](docs/DEYE_ENTITY_MAPPING.md) · [Deye LCD documentation](docs/DEYE_LCD.md)

![Deye LCD 0.6 information](docs/images/deye-about-0110.png)

## Current dashboard gallery

All images show the 0.11.0 standalone card with synthetic demonstration readings. [Full screenshot gallery](docs/SCREENSHOTS.md)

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

![Energy Station desktop](docs/images/energy-station-0110.png)

<img src="docs/images/energy-station-phone-0110.png" alt="Energy Station phone layout" width="300">

### Cloud Flow

![Cloud Flow desktop](docs/images/cloud-flow-0110.png)

<img src="docs/images/cloud-flow-phone-0110.png" alt="Cloud Flow phone layout" width="390">

<img src="docs/images/cloud-rainy-0110.png" alt="Cloud Flow rain" width="420"> <img src="docs/images/cloud-snowy-0110.png" alt="Cloud Flow snow" width="420">

### Energy flows

![Energy flows desktop](docs/images/overview-0110.png)

<img src="docs/images/overview-phone-0110.png" alt="Energy flows phone layout" width="300">

### Compact metrics

![Compact metrics desktop](docs/images/compact-0110.png)

<img src="docs/images/compact-phone-0110.png" alt="Compact metrics phone layout" width="300">

### Full System Analytics

![Full System Analytics](docs/images/full-0110.png)

<img src="docs/images/full-phone-0110.png" alt="Full System Analytics phone layout" width="300">

## Install with HACS

1. Open **HACS → Custom repositories**.
2. Add `https://github.com/bobantonbob/lovelace-anma-card`, category **Dashboard**.
3. Find **ANMA Energy Dashboards** and download it.
4. Check the resource `/hacsfiles/lovelace-anma-card/anma-card.js`, type **JavaScript module**.
5. Add a Manual card and paste the YAML exported by ANMA, or use an example.

Every dashboard uses `type: custom:anma-card`. Its `layout.template` selects the view. Cloud Flow's images are embedded in the resource, so it needs no extra asset downloads or card installation.

This is a HACS custom repository; inclusion in the default HACS catalog is a separate review.

### Manual installation

Download **anma-card.js**, or the manual-install ZIP, from the release. Copy the JS file to `/config/www/anma/anma-card.js`. Register `/local/anma/anma-card.js?v=0.11.0` as a JavaScript module. Update your existing ANMA resource when upgrading and keep one active resource.

## Connect your readings

Use existing power entities in W, kW or MW, and energy entities in Wh, kWh or MWh. Configure grid status separately: zero grid power alone does not establish an outage. Choose import/export and charge/discharge sign conventions that match your equipment.

Appliance readings describe their parent group; they are not added to the parent total a second time. Visibility changes the drawing, not the physical wiring. Missing live inputs stay unavailable. Preview examples use synthetic values; the installed card does not substitute those readings for your sensors.

[Configuration](docs/CONFIGURATION.md) · [Three-view dashboard example](examples/three-tab-dashboard.yaml) · [Validation](docs/VALIDATION.md)

## Gallery and compatibility

The new gallery uses current browser captures at desktop and phone widths. Historical release screenshots remain available with their previous release notes in [CHANGELOG.md](CHANGELOG.md).

Modern container-query support is required. Forecast capabilities depend on your weather provider, and history needs recorded Home Assistant data. The platform backend, sensors and device integrations are not installed by this frontend card.

## License

[MIT](LICENSE) · Copyright (c) 2026 Anton Babenko and ANMA contributors.
