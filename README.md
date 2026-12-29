# ANMA Energy Dashboards for Home Assistant

ANMA is a custom Lovelace card for Home Assistant. Track solar PV generation, battery charge, grid imports and home consumption on a phone, tablet or wall display. Use your existing sensors to recreate a Deye inverter LCD, follow animated power flows or estimate battery runtime.

## What's new in v0.15.0

Energy Map and Smart Day now support additional appliance sensors. Open **Connections**, choose **Add appliance**, and enter a name and a power entity in W or kW. Existing bindings are preserved.

- Energy Map shows separate flows and consumption shares, updates the unmetered remainder and avoids counting duplicate appliance entities twice.
- Smart Day shows live power readings alongside the existing tariff and solar recommendations. Adding a meter does not schedule or control the appliance.
- Tested YAML round trips with 24 additional meters.

## Dashboard highlights

[Energy Map](#anma-energy-map) shows where household power goes. [Smart Day](#anma-smart-day) suggests when to run appliances using your tariff and forecast. [Compact metrics](#compact-metrics) adds history, battery estimates and a backup indicator. [Cloud Flow](#cloud-flow) now displays a small optional alert icon above the house.

| Energy Map | Smart Day |
| --- | --- |
| [![Energy Map with simulated appliance readings](docs/images/energy_map.png)](#anma-energy-map) | [![Day and night prices with a solar window](docs/images/smart_day.png)](#anma-smart-day) |

Update the card before importing either new template. Keep your existing sensor bindings and use one ANMA resource in Home Assistant.

| What do you want to see? | Start here |
| --- | --- |
| Deye inverter display and Solarman sensor bindings | [Deye LCD](#deye-lcd) |
| Individual PV strings, batteries and load groups | [Energy Station](#energy-station) |
| A house with animated rain, snow, your own photos and an optional air alert | [Cloud Flow](#cloud-flow) |
| Battery runtime, solar forecast, MPPT and phase diagnostics | [Energy Advisor](#energy-advisor) |
| Power flow diagram, weather and history | [Energy flows](#energy-flows) |
| Large readings for a small display | [Compact metrics](#compact-metrics) |
| Household consumption by device | [ANMA Energy Map](#anma-energy-map) |
| Time-of-use prices and solar surplus | [ANMA Smart Day](#anma-smart-day) |
| An existing combined layout | [Full System Analytics](#full-system-analytics) |

[Install the card](#installation) · [Download v0.15.0](https://github.com/bobantonbob/lovelace-anma-card/releases/tag/v0.15.0) · [Configuration](docs/CONFIGURATION.md) · [Changelog](CHANGELOG.md)

Build a layout on the [ANMA Energy Platform](https://app.anma-electric.com.ua/) or use an example from this repository. Each layout uses `custom:anma-card`. In the card editor, open **General → Card language** to follow Home Assistant or select English or Ukrainian. Use **⛶** to expand a dashboard and **Esc** to return. If native fullscreen is blocked, supported browsers expand the card within the tab.

## Choose a dashboard

All screenshots use simulated readings and English labels. [Open the gallery](docs/SCREENSHOTS.md).

### Deye LCD

Read solar, grid, battery and load gauges together. Choose a dark, light, custom or classic display. Set your inverter model and Solarman prefix, then review the proposed entities before using controls. [LCD guide](docs/DEYE_LCD.md) · [Solarman mapping](docs/DEYE_ENTITY_MAPPING.md)

![Deye LCD on desktop](docs/images/power_flow.png)

<details>
<summary>Phone view and additional screenshots</summary>

<img src="docs/images/power_flow-phone.png" width="390" alt="Deye LCD on a phone">

**Light palette**

![Light palette](docs/images/deye-light.png)

</details>

### Energy Station

Follow individual PV strings, battery banks and load groups through the inverter. Use this layout to compare channels and see which circuits draw power. [Energy Station example](examples/energy-station.yaml)

![Energy Station on desktop](docs/images/energy_station.png)

<details>
<summary>Phone view</summary>

<img src="docs/images/energy_station-phone.png" width="390" alt="Energy Station on a phone">

</details>

### Cloud Flow

See the house, solar array, battery and grid in one illustrated scene. Add weather, a forecast or an EV when your installation supplies those readings. [Example configuration](examples/cloud-flow-card.yaml)

![Cloud Flow on desktop](docs/images/cloud-default.png)

#### Weather, forecasts and custom photos

**Rain** | **Snow with a simulated yellow alert**
:---: | :---:
[![Cloud Flow with animated rain and an hourly weather forecast](docs/images/weather-rainy.png)](docs/images/weather-rainy.png) | [![Snow and an optional Ukraine Alarm icon above the house](docs/images/weather-snowy.png)](docs/images/weather-snowy.png)

Select a `weather.*` entity in **Cloud Flow · Connections → Cloud Flow · weather and atmosphere**. Rain and snow follow current conditions. Adjust the intensity or turn the effects off while keeping the forecast. The independent alert icon can appear in any weather.

**Sunny weather** | **Uploaded background at 85% visibility**
:---: | :---:
[![Sunny solar dashboard with a three-period forecast](docs/images/weather-sunny.png)](docs/images/weather-sunny.png) | [![Cloud Flow with an uploaded landscape behind live readings](docs/images/custom-sky.png)](docs/images/custom-sky.png)

Under **Scene background**, upload a photo or enter its URL. Under **Custom equipment images**, replace individual illustrations with your own panels, inverter, battery, grid, non-backup load or EV. The energy readings and connections stay in place.

[Open the illustrated setup guide](docs/CLOUD_FLOW_GUIDE.md) · [Weather configuration reference](docs/CONFIGURATION.md#cloud-flow-weather)

#### Optional Ukraine Alarm icon

Only Cloud Flow supports this icon. Tap it to read the alert state and sensor name. It is off by default. In Home Assistant, add [Ukraine Alarm](https://www.home-assistant.io/integrations/ukraine_alarm/) for your area. Edit the card, open **Cloud Flow → Connections → Ukraine Alarm** and check **Show alert icon above the house**. Assign **Air**, **Air (red)** and **Air (yellow)** for the same area and save. Uncheck the box to hide the icon without losing your selections.

![Cloud Flow with an inactive alert above the house](docs/images/cloud_flow.png)

[Setup, sensor IDs and troubleshooting](docs/UKRAINE_ALARM.md). The icon reflects Home Assistant data. Follow official alerts.

<details>
<summary>Phone view and additional screenshots</summary>

<img src="docs/images/cloud_flow-phone.png" width="390" alt="Cloud Flow on a phone">

**Card editor and sensor fields**

![Card editor and sensor fields](docs/images/alarm-editor.png)

**Yellow alert with the full dashboard**

![Yellow alert with the full dashboard](docs/images/alarm-yellow.png)

**Red alert on a phone**

![Red alert on a phone](docs/images/alarm-red.png)

</details>

### Energy Advisor

Check estimated battery runtime, generation and household demand. Hover or touch the daily power graph to compare readings for a 15-minute interval. The System tab compares measurements with configured limits. A dash means a value is missing. [Advisor guide](docs/ADVISOR.md) · [Example](examples/advisor.yaml)

![Energy Advisor on desktop](docs/images/advisor.png)

<details>
<summary>Phone view and additional screenshots</summary>

<img src="docs/images/advisor-phone.png" width="390" alt="Energy Advisor on a phone">

**Power comparison by interval**

![Power comparison by interval](docs/images/advisor-hover.png)

**Forecast**

![Forecast](docs/images/advisor-forecast.png)

**System diagnostics**

![System diagnostics](docs/images/advisor-system.png)

</details>

### Energy flows

Trace power between solar, the inverter, the grid, storage and the house. Switch between Flow, Metrics, Weather and Chart to explore the same installation. For historical charts, check that Home Assistant records the selected sensors.

![Energy flows on desktop](docs/images/overview.png)

<details>
<summary>Phone view</summary>

<img src="docs/images/overview-phone.png" width="390" alt="Energy flows on a phone">

</details>

### Compact metrics

Choose a line chart, bar or ring. Tap a reading to see its entity ID. History intervals range from 15 minutes to 24 hours and depend on Home Assistant Recorder. Set battery capacity and reserve to estimate time remaining at the current power. A grid availability binary sensor reports backup operation when it switches off. Zero grid power alone does not trigger backup mode.

![Compact metrics on desktop](docs/images/compact.png)

<details>
<summary>Phone view</summary>

<img src="docs/images/compact-phone.png" width="390" alt="Compact metrics on a phone">

</details>

### ANMA Energy Map

[Example YAML](examples/energy-map.yaml) · Replace the sample entity IDs with your own.

Bind total home power and up to three non-overlapping appliance sensors in W or kW. Other is the unmetered remainder. Solar share appears when generation, grid import and battery discharge balance the load within 10 W. The chart omits source ribbons when the split is uncertain.

![ANMA Energy Map on desktop](docs/images/energy_map.png)

<details>
<summary>Phone view</summary>

<img src="docs/images/energy_map-phone.png" width="390" alt="ANMA Energy Map on a phone">

</details>

### ANMA Smart Day

[Example YAML](examples/smart-day.yaml) · Replace the sample entity IDs with your own.

Set two rates per kWh, currency and local night hours. For a solar window, bind a sensor whose hourly_kw attribute holds 24 numeric surplus forecasts in kW from midnight. The card highlights the three consecutive positive hours with the highest total. Suggested start times are illustrative. The card never switches equipment.

![ANMA Smart Day on desktop](docs/images/smart_day.png)

<details>
<summary>Phone view</summary>

<img src="docs/images/smart_day-phone.png" width="390" alt="ANMA Smart Day on a phone">

</details>

### Full System Analytics

This legacy layout keeps existing installations working. It combines the flow diagram with metrics, weather and history. For new diagnostic dashboards, try Energy Advisor.

![Full System Analytics on desktop](docs/images/full.png)

<details>
<summary>Phone view</summary>

<img src="docs/images/full-phone.png" width="390" alt="Full System Analytics on a phone">

</details>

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
4. Select **Add resource**, enter `/local/anma/anma-card.js?v=0.15.0` for version 0.15.0 and choose **JavaScript module**. Use the version of the file you downloaded. Reload the browser.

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

Earlier screenshots are available in the [release history](https://github.com/bobantonbob/lovelace-anma-card/releases).

Modern container-query support is required. Forecast capabilities depend on your weather provider, and history needs recorded Home Assistant data. The platform backend, sensors and device integrations are not installed by this frontend card.

## License

[MIT](LICENSE) · Copyright (c) 2026 Anton Babenko and ANMA contributors.
