# Dashboard gallery

English desktop and phone captures from v0.13.1 with simulated readings.

### Deye LCD

Read solar, grid, battery and load gauges together. Choose a dark, light, custom or classic display. Set your inverter model and Solarman prefix, then review the proposed entities before using controls. [LCD guide](DEYE_LCD.md) · [Solarman mapping](DEYE_ENTITY_MAPPING.md)

![Deye LCD on desktop](images/power_flow.png)




<img src="images/power_flow-phone.png" width="390" alt="Deye LCD on a phone">

**Light palette**

![Light palette](images/deye-light.png)



### Energy Station

Follow individual PV strings, battery banks and load groups through the inverter. Use this layout to compare channels and see which circuits draw power.

![Energy Station on desktop](images/energy_station.png)




<img src="images/energy_station-phone.png" width="390" alt="Energy Station on a phone">



### Cloud Flow

See the house, solar array, battery and grid in one illustrated scene. Add weather, a forecast or an EV when your installation supplies those readings. [Example configuration](../examples/cloud-flow-card.yaml)

![Cloud Flow on desktop](images/cloud-default.png)

#### Weather, forecasts and custom photos

**Rain** | **Snow with a simulated yellow alert**
:---: | :---:
[![Cloud Flow with animated rain and an hourly weather forecast](images/weather-rainy.png)](images/weather-rainy.png) | [![Snow and an optional Ukraine Alarm strip above the entire energy dashboard](images/weather-snowy.png)](images/weather-snowy.png)

Select a `weather.*` entity in **Cloud Flow · Connections → Cloud Flow · weather and atmosphere**. Rain and snow follow current conditions. Adjust the intensity or turn the effects off while keeping the forecast. The independent alert strip can appear in any weather.

**Sunny weather** | **Uploaded background at 85% visibility**
:---: | :---:
[![Sunny solar dashboard with a three-period forecast](images/weather-sunny.png)](images/weather-sunny.png) | [![Cloud Flow with an uploaded landscape behind live readings](images/custom-sky.png)](images/custom-sky.png)

Under **Scene background**, upload a photo or enter its URL. Under **Custom equipment images**, replace individual illustrations with your own panels, inverter, battery, grid, non-backup load or EV. The energy readings and connections stay in place.

[Open the illustrated setup guide](CLOUD_FLOW_GUIDE.md) · [Weather configuration reference](CONFIGURATION.md#cloud-flow-weather)

#### Optional Ukraine Alarm strip

Only Cloud Flow supports this strip. It is off by default. In Home Assistant, add [Ukraine Alarm](https://www.home-assistant.io/integrations/ukraine_alarm/) for your area. Edit the card, open **Cloud Flow → Connections → Ukraine Alarm** and check **Show alert strip**. Assign **Air**, **Air (red)** and **Air (yellow)** for the same area and save. Uncheck the box to hide the strip without losing your selections.

![Cloud Flow with an inactive alert above the energy scene](images/cloud_flow.png)

[Setup, sensor IDs and troubleshooting](UKRAINE_ALARM.md). The strip reflects Home Assistant data. Follow official alerts.




<img src="images/cloud_flow-phone.png" width="390" alt="Cloud Flow on a phone">

**Card editor and sensor fields**

![Card editor and sensor fields](images/alarm-editor.png)

**Yellow alert with the full dashboard**

![Yellow alert with the full dashboard](images/alarm-yellow.png)

**Red alert on a phone**

![Red alert on a phone](images/alarm-red.png)



### Energy Advisor

Check estimated battery runtime, generation and household demand. Hover or touch the daily power graph to compare readings for a 15-minute interval. The System tab compares measurements with configured limits. A dash means a value is missing. [Advisor guide](ADVISOR.md) · [Example](../examples/advisor.yaml)

![Energy Advisor on desktop](images/advisor.png)




<img src="images/advisor-phone.png" width="390" alt="Energy Advisor on a phone">

**Power comparison by interval**

![Power comparison by interval](images/advisor-hover.png)

**Forecast**

![Forecast](images/advisor-forecast.png)

**System diagnostics**

![System diagnostics](images/advisor-system.png)



### Energy flows

Trace power between solar, the inverter, the grid, storage and the house. Switch between Flow, Metrics, Weather and Chart to explore the same installation.

![Energy flows on desktop](images/overview.png)




<img src="images/overview-phone.png" width="390" alt="Energy flows on a phone">



### Compact metrics

Use a small panel for the readings you check most often. Compare generation, consumption, battery charge and grid power at a glance.

![Compact metrics on desktop](images/compact.png)




<img src="images/compact-phone.png" width="390" alt="Compact metrics on a phone">



### Full System Analytics

This legacy layout keeps existing installations working. It combines the flow diagram with metrics, weather and history. For new diagnostic dashboards, try Energy Advisor.

![Full System Analytics on desktop](images/full.png)




<img src="images/full-phone.png" width="390" alt="Full System Analytics on a phone">
