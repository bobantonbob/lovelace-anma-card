# Energy Advisor

Install ANMA Card 0.11.0 or later. Add a manual card using [advisor.yaml](../examples/advisor.yaml). Replace the example entities in the visual equipment editor. Clear any unused entries. The card reads Home Assistant locally.

## Live

Under layout.powerFlow.advisor, set capacity to total battery bank kWh, reserve to your SOC floor (default 20%), phaseLimit to the applicable current per phase in A and channels to your tracker count (1–32). Set palette to auto, dark or light. A single verified battery energy value can supply capacity when no override is set. For multiple modules enter total capacity yourself.

| Sensor key | Meaning |
|---|---|
| solar_power, load_power, ac | Generation, home consumption and inverter AC output in W or kW |
| battery_power, grid_power | W or kW. Positive for discharge and import. Use invertBattery and invertGrid to reverse polarity. |
| battery_soc, battery_voltage, battery_current | %, V and A. Battery power determines direction. |
| pv1v, pv1a through pv32v, pv32a | Tracker voltage and current in V and A |
| l1a, l1v through l3a, l3v | Phase current and voltage |
| forecast, tomorrow | Forecast totals in Wh or kWh |

Runtime uses energy above reserve divided by measured discharge. Charging or discharge below 10 W gives no estimate. Battery health, changes in load and conversion losses can change runtime.

## Full screen and chart inspection

Select **⛶** to expand the dashboard. Hover or touch the plot for the interval and all available series. Each actual value is the last recorded power sample in that quarter hour. It is not an energy total.

Starting with 0.12.0 the equipment editor accepts optional references under layout.powerFlow.advisor.limits. Use ac (W), high (upper tracking voltage in V), amps (A per MPPT), charge and discharge (A), and max (battery upper voltage in V). Use the exact equipment datasheet. Verified inverter fields take precedence. No limit means a reading exists without a reference. No data means the measurement is missing. Phase voltage is shown as a reading only.

## Forecast

Home Assistant history supplies today's power readings in browser local time, sampled into 15-minute intervals. Gaps remain empty. The forecast curve needs Solcast detailedForecast entries with period_start and pv_estimate in kW. Daily totals alone do not provide a curve.

## System

Select one inverter, battery and panel model in an Advisor-enabled ANMA studio and export the custom card. The export carries selected numeric fields and available source links. No catalog database or credentials are required in HA. Refresh profiles by exporting again. Equipment with an unresolved critical conflict is excluded. Missing limits show a dash. The standalone example starts without profiles.

At 90% of a reference the card highlights reduced margin. AC nameplate power is a reference. MPPT operating voltage and absolute DC limits serve different purposes. The strings array specifies modules in series per tracker for a single string at STC. Check temperature corrections, parallel strings and system compatibility in System Builder. Advisor is read-only and does not provide electrical protection.
