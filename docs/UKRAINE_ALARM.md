# Cloud Flow · Ukraine Alarm

![Air alert settings](images/air-settings.png)


У Home Assistant відкрийте Налаштування → Пристрої та служби → Додати інтеграцію → [Ukraine Alarm](https://www.home-assistant.io/integrations/ukraine_alarm/). Виберіть свій регіон. У меню Інструменти розробника → Стани знайдіть ідентифікатори Air, Air (red) та Air (yellow) для цього регіону. У Cloud Flow → З’єднання → Ukraine Alarm увімкніть смужку й виберіть ці сутності. Збережіть картку. У вебредакторі без підключення до HA вставте ідентифікатори вручну. Демо не відображає реальні тривоги.

In Home Assistant, add Ukraine Alarm under Settings → Devices & services and select your area. Find the binary sensor IDs under Developer Tools → States. In Cloud Flow → Connections → Ukraine Alarm, enable the strip and select Air, Air (red) and Air (yellow) for the same area. Save the card. In the offline editor, paste IDs manually. The strip is off by default. Example keys inside layout.powerFlow.cloud (replace all example IDs):

~~~yaml
showAirAlert: true
airEntity: binary_sensor.example_air
airRed: binary_sensor.example_air_red
airYellow: binary_sensor.example_air_yellow
~~~

Air is required for green. Red takes priority over yellow. If only Air is active the strip says the level is unknown. Green requires all configured sensors to report off. Missing readings without an active signal, demo mode and reported disconnection show no data. The strip mirrors HA states and cannot verify upstream freshness or identify missiles or drones. Follow official alerts.

Червоний рівень має пріоритет над жовтим. Коли активний лише загальний Air, рівень невідомий. Зелений означає, що Air та всі налаштовані сенсори вимкнені. Без активного сигналу за неповних даних смужка сіра. Картка відображає останній стан Home Assistant і не може підтвердити актуальність джерела чи визначити тип загрози. Орієнтуйтеся на офіційні оповіщення.

## Troubleshooting / Якщо смужки не видно

Edit the card in Home Assistant, select Cloud Flow · Connections, tick Show alert strip and save. Only Cloud Flow has this option. If missing, check the installed card version (0.13.0 or later), reload the browser and ensure only one ANMA resource is active. To hide the strip, uncheck it. Sensor assignments are retained.

У режимі редагування картки виберіть Cloud Flow · З’єднання, поставте галочку «Показувати смужку тривоги» й збережіть. Опція є лише у Cloud Flow від 0.13.0. Якщо її немає, перевірте версію, оновіть сторінку та переконайтеся, що підключено один ресурс ANMA. Якщо бачите «Немає даних», перевірте ідентифікатори й доступність сенсорів у Станах. Зняття галочки зберігає прив’язки.

![Yellow demo](images/air-yellow.png)

![Red demo on a phone](images/air-red.png)
