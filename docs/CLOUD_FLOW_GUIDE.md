# Cloud Flow for Home Assistant

Use the visual card editor to change the scene without editing JavaScript. Start with the [Cloud Flow example](../examples/cloud-flow-card.yaml) or export a layout from [ANMA](https://app.anma-electric.com.ua/). Replace sample entities with your own. Open **Edit dashboard → Edit card → Cloud Flow · Connections**. Save after changing each group.

## Show current weather and a forecast

1. In Home Assistant, open **Developer Tools → States** and find a weather entity such as `weather.home`. Use the ID shown by your installation.
2. Open **Cloud Flow · weather and atmosphere** and set **Current weather entity**. Leave the forecast entity empty to use the same provider, or select a second weather entity.
3. Select **Show forecast**. Auto prefers hourly forecasts, then daily, then day/night, depending on the provider. Cloud Flow displays up to three upcoming periods.
4. Turn on **Weather background effects** and adjust **Weather effects intensity**. Start at 35%. The examples below use 88% to make the precipitation easy to see.

![Weather entity, forecast and intensity controls](images/editor-weather.png)

Rain and snow respond to the **current** weather state. Tomorrow’s forecast does not change today’s scene. To try a condition without waiting for it, use **Demo weather** in the ANMA website preview with no current weather entity assigned. Demo weather does not override a connected provider.

![Rain over solar panels and a house](images/weather-rainy.png)

## Combine snow and an air alert

Only Cloud Flow has the optional **Ukraine Alarm** icon. Its sensors are independent of the weather provider. In **Ukraine Alarm**, enable **Show alert icon above the house**, select the general Air sensor and the red and yellow sensors for the same area, then save. Disable the checkbox to hide it. [Sensor setup and status meanings](UKRAINE_ALARM.md).

![Simulated snow, forecast and yellow alert with the entire dashboard visible](images/weather-snowy.png)

The alert and all energy values in these examples are simulated. Follow official alerts. Missing alert data is shown in gray.

## Add your own background photo

Open **Scene background**. Upload a JPEG, PNG or WebP file up to 10 MB, or use an image URL accessible from every viewing device. For example, a file at `/config/www/garden.jpg` can be referenced as `/local/garden.jpg`. Choose a landscape or a photo of your installation that leaves room for the readings.

- **Photo fit** controls whether the image fills the area with cropping or fits entirely inside it.
- **Photo position** determines which part stays visible when cropped.
- **Background visibility** changes the image opacity. Lower it if the numbers are hard to read.
- **Remove card background** restores the built-in scene.

![Background upload, URL, fit, position and opacity](images/editor-background.png)

The example below uses the project’s own sky image uploaded through the file picker, with visibility set to 85%. Use your own file for a different view.

![Uploaded landscape behind the complete dashboard](images/custom-sky.png)

## Replace individual equipment images

In **Custom equipment images**, choose the file for Solar, Grid, House / inverter, Battery, Non-backup or Vehicle. Use PNG or WebP up to 2 MiB per image. Transparent edges help the equipment blend into the scene. The card fits the image into the existing frame. Replacing an illustration keeps the sensor assignment and flow direction unchanged.

![Six equipment image slots](images/editor-equipment.png)

## Check the result

- **No rain or snow** — verify the current condition, effects checkbox and intensity. Reduced motion settings can limit animation.
- **Forecast unavailable** — try Auto and check whether your weather entity offers forecasts.
- **Photo missing on another device** — check the URL from that device or use a file upload. Avoid sharing exported layouts containing private photos.
- **No alert icon** — check that the layout is Cloud Flow and the checkbox is enabled. A gray icon indicates missing data.

[Configuration fields](CONFIGURATION.md#cloud-flow-weather) · [All dashboards](SCREENSHOTS.md) · [Installation](../README.md#installation)
