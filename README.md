# Weather and currency Telegram bot

Учебный Telegram-бот на Node.js и Hono. Принимает сообщения через webhook, показывает текущую погоду и переводит валюты в доллары США.

## Команды

- `/start` — список команд.
- `/weather Минск` — текущая температура и описание погоды из WeatherAPI.com.
- `/convert 100 EUR` — сумма в USD по последнему доступному курсу Frankfurter. Курсы обновляются не непрерывно; дата указана в ответе.

## Production

Бот развёрнут на Render по `render.yaml`.

- Бот: https://t.me/<username> (TODO)
- Health: https://<service>.onrender.com/health (TODO)

Секреты (`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`) задаются в дашборде Render (`sync: false`), в репозитории их нет. Адрес webhook берётся из `RENDER_EXTERNAL_URL`. Изменения только в `docs/**` и `*.md` не запускают пересборку. На бесплатном плане сервис засыпает после 15 минут простоя, поэтому первый ответ может прийти с задержкой.

## Локальный запуск

Нужны Node.js 22.9 или новее, npm, [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/), бот от [BotFather](https://t.me/BotFather) и бесплатный [ключ WeatherAPI](https://www.weatherapi.com/).

1. Установите зависимости: `npm install`.
2. Скопируйте `.env.example` в `.env` и заполните значения. Личные переопределения можно положить в `.env.local`: он читается после `.env`. Оба файла исключены из Git. Без обязательной переменной приложение падает на старте.
3. В отдельном терминале запустите `npm run tunnel` и впишите выданный HTTPS-адрес в `WEBHOOK_BASE_URL`.
4. Запустите `npm start`. Сервер работает на порту 3002 и сам регистрирует webhook. После смены адреса туннеля или любой переменной перезапустите сервер.
5. Проверьте `curl http://localhost:3002/health` → `{"status":"ok"}`, затем команды в Telegram.

## Архитектура

Код лежит в `src/`: `presentation` (HTTP, роутер, presenter'ы) → `application` (use case'ы) → `adapters` (Telegram, WeatherAPI, Frankfurter). Правила слоёв и именования — в [AGENTS.md](AGENTS.md). Диаграммы PlantUML — в `docs/c4`: `context.puml` и `container.puml` в корне, компоненты по сценариям в `component/` (читаются сверху вниз по слоям), deployment в `deployment/` (`local.puml`, `production.puml`). Общий стиль — `style.iuml`.

## Скриншот диалога

После локального запуска добавьте сюда скриншот настоящего диалога с ответами на `/start`, `/weather` и `/convert`.
