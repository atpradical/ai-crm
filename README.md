# Weather and currency Telegram bot

Учебный Telegram-бот на Node.js и Hono. Принимает сообщения через webhook, показывает текущую погоду и переводит валюты в доллары США.

## Команды

- `/start` — список команд.
- `/weather Минск` — текущая температура и описание погоды из WeatherAPI.com.
- `/convert 100 EUR` — сумма в USD по последнему доступному курсу Frankfurter. Курсы обновляются не непрерывно; дата указана в ответе.

## Локальный запуск

Нужны Node.js 18.17 или новее, npm, [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/), бот от [BotFather](https://t.me/BotFather) и бесплатный [ключ WeatherAPI](https://www.weatherapi.com/).

1. Установите зависимости: `npm install`.
2. Скопируйте `token.example.mjs` в `token.mjs` и заполните `TELEGRAM_TOKEN`, `WEATHER_API_KEY` и `WEBHOOK_SECRET`. Секрет webhook — случайная строка из 1–256 латинских букв, цифр, `_` или `-`. Файл `token.mjs` исключён из Git; никому не отправляйте его содержимое.
3. В отдельном терминале запустите `npm run tunnel` и скопируйте выданный HTTPS-адрес. Туннель можно запустить до сервера.
4. В первом терминале запустите `WEBHOOK_BASE_URL=https://YOUR-TUNNEL.trycloudflare.com npm start`, подставив адрес туннеля без завершающего слеша. Сервер работает на порту 3002 и сам регистрирует webhook. После перезапуска туннеля адрес изменится: перезапустите сервер с новым адресом.
5. Откройте бота в Telegram и проверьте команды. Дополнительно проверьте пустые аргументы, неизвестный город, некорректную сумму и валюту, а также недоступность API.

## Архитектура

`presentation` принимает webhook и направляет команду в `application`. Use case проверяет входные данные и формирует ответ; `adapters` работают с Telegram, WeatherAPI и Frankfurter. Диаграммы PlantUML находятся в `docs/c4`.

## Скриншот диалога

После локального запуска добавьте сюда скриншот настоящего диалога с ответами на `/start`, `/weather` и `/convert`.
