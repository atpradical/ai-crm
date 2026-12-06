# Telegram bot: weather, currency and jokes

Учебный Telegram-бот на Node.js и Hono. Принимает сообщения через webhook, показывает погоду, конвертирует валюты и присылает шутки.

## Команды

- `/start` — приветствие по имени и примеры команд.
- `/weather Минск` — текущая погода из WeatherAPI.com.
- `/convert 100 USD EUR` — конвертация по последнему курсу Frankfurter, дата курса в ответе.
- `/joke` или `/joke programming` — случайная безопасная шутка из JokeAPI, с категорией — из неё (Any, Misc, Programming, Pun, Spooky, Christmas).
- Любое другое сообщение — «Рад буду помочь, выбери команду» и список команд.

Спецификации — в [docs/specs](docs/specs), диаграммы сценариев — в [docs/use-cases](docs/use-cases).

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

Код лежит в `src/`: `presentation` (HTTP, роутер, presenter'ы) → `application` (use case'ы) → `adapters` (Telegram, WeatherAPI, Frankfurter). Правила слоёв и именования — в [AGENTS.md](AGENTS.md). Диаграммы PlantUML — в `docs/c4`: `context.puml` и `container.puml` в корне, компоненты по сценариям в `component/` (читаются сверху вниз по слоям), deployment в `deployment/` (`local.puml`, `production.puml`). Общий стиль — `style.iuml`. Use case диаграммы (успех и отказы) — в `docs/use-cases`.

## Ручная проверка

Тестов пока нет; сценарии пройдены вручную в Telegram. Сбой JokeAPI проверяется запуском с `JOKE_API_BASE_URL=https://v2.jokeapi.dev/nope`.

| # | Сообщение | Ожидаемый ответ | Статус |
|---|---|---|---|
| 1 | `/start` | «👋 Привет, <имя>! …» с примерами `/convert`, `/weather`, `/joke` | ⏳ |
| 2 | `привет` | «Рад буду помочь, выбери команду:» и список команд с `/joke` | ⏳ |
| 3 | `/joke` | 😄 случайная шутка | ⏳ |
| 4 | `/joke programming` | 😄 шутка про программирование | ⏳ |
| 5 | `/Joke@<bot> PROGRAMMING` | 😄 шутка про программирование | ⏳ |
| 6 | `/joke` (шутка из двух частей) | Завязка, пустая строка, развязка | ⏳ |
| 7 | `/joke` (шутка из одной части) | Текст шутки | ⏳ |
| 8 | `/joke foo` | «❌ Не нашёл шуток в категории «foo».» + формат | ⏳ |
| 9 | `/joke dark` | «❌ Не нашёл шуток в категории «dark».» + формат (в safe-mode их нет) | ⏳ |
| 10 | `/joke programming please` | «🤔 Не понял запрос.» + формат | ⏳ |
| 11 | `/joke` при неверном `JOKE_API_BASE_URL` | «⚠️ Сервис шуток сейчас недоступен, попробуй позже.» | ⏳ |
| 12 | `/weather Минск` после п. 11 | Погода, бот работает дальше | ⏳ |
| 13 | `/convert 10 usd eur` | «10 USD ≈ … EUR» и курс с датой | ⏳ |
| 14 | `/convert 10 usd xxx` | «Не удалось найти курс для этих валют…» | ⏳ |
| 15 | `/convert 100` | «Укажите сумму и две валюты: /convert 100 USD EUR» | ⏳ |
| 16 | `/weather` | «Укажите город: /weather Минск» | ⏳ |

Статусы: ✅ пройдено, ❌ не пройдено, ⏳ не проверено.

## Скриншот диалога

После локального запуска добавьте сюда скриншот настоящего диалога с ответами на `/start`, `/weather` и `/convert`.
