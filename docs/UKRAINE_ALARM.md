# Cloud Flow · Ukraine Alarm

#### Optional Ukraine Alarm icon

Only Cloud Flow supports this icon. Tap it to read the alert state and sensor name. It is off by default. In Home Assistant, add [Ukraine Alarm](https://www.home-assistant.io/integrations/ukraine_alarm/) for your area. Edit the card, open **Cloud Flow → Connections → Ukraine Alarm** and check **Show alert icon above the house**. Assign **Air**, **Air (red)** and **Air (yellow)** for the same area and save. Uncheck the box to hide the icon without losing your selections.

![Cloud Flow with an inactive alert above the house](images/cloud_flow.png)

![Cloud Flow connection settings](images/alarm-editor.png)

Find the three binary sensor IDs in **Developer Tools → States**. Use the exact IDs for one area. The general Air sensor is required for an inactive reading. The two level sensors are optional. To configure the same feature in YAML, merge the following keys into your existing `layout.powerFlow.cloud` section. Keep the rest of the layout intact.

~~~yaml
showAirAlert: true
airEntity: binary_sensor.example_air
airRed: binary_sensor.example_air_red
airYellow: binary_sensor.example_air_yellow
~~~

Air is required for green. Red takes priority over yellow. If only Air is active the icon says the level is unknown. Green requires all configured sensors to report off. Missing readings without an active signal, demo mode and reported disconnection show no data. The icon mirrors HA states and cannot verify upstream freshness or identify missiles or drones. Follow official alerts.


## Reading the icon

A green shield indicates inactive sensors, a yellow triangle indicates yellow and a red siren indicates red. An orange diamond indicates an active alert of unknown severity. A gray question mark means no data.

Green means all configured sensors report off. Yellow and red reflect the corresponding level sensors. If only the general sensor is active, the icon shows an alert with unknown severity. Gray means data is missing. The card cannot distinguish missiles from drones. Always follow official alerts.

![Yellow level with energy readings](images/alarm-yellow.png)

<img src="images/alarm-red.png" width="390" alt="Red level above the mobile dashboard">

## Troubleshooting

If you see only the icon, verify that the original Cloud Flow layout is still present and update the card to 0.14.0 or later. Reload the browser and keep only one active ANMA module. For missing data, check entity availability and the selected area. Demo mode does not report live alerts.
