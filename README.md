# Telegram bot: weather, currency, jokes and dogs

Учебный Telegram-бот на Node.js и Hono. Принимает сообщения через webhook, показывает погоду, конвертирует валюты, присылает шутки и фото собак.

## Команды

- `/start` — приветствие по имени и примеры команд.
- `/weather Минск` — текущая погода из WeatherAPI.com.
- `/convert 100 USD EUR` — конвертация по последнему курсу Frankfurter, дата курса в ответе.
- `/joke` или `/joke programming` — случайная безопасная шутка из JokeAPI, с категорией — из неё (Any, Misc, Programming, Pun, Spooky, Christmas).
- `/dog` — случайное фото собаки из Dog CEO, картинкой в чате, без подписи.
- Любое другое сообщение — «Рад буду помочь, выбери команду» и список команд.

Спецификации — в [docs/specs](docs/specs), диаграммы сценариев — в [docs/use-cases](docs/use-cases).

## Production

Бот развёрнут на Render по `render.yaml` из ветки `main`.

- Бот: https://t.me/HeyBroTalksBot
- Health: https://ai-crm-bot.onrender.com/health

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

Тестов пока нет; сценарии пройдены вручную в Telegram. Сбой внешних сервисов проверяется запуском с неверным адресом: `JOKE_API_BASE_URL=https://v2.jokeapi.dev/nope` или `DOG_API_BASE_URL=https://dog.ceo/api/nope`. Отказ Telegram в отправке фото (п. 22) проверяется вызовом use case с несуществующим `chat_id`: Telegram отвечает ошибкой `sendPhoto`.

| # | Сообщение | Ожидаемый ответ | Статус |
|---|---|---|---|
| 1 | `/start` | «👋 Привет, <имя>! …» с примерами `/convert`, `/weather`, `/joke`, `/dog` | ⏳ |
| 2 | `привет` | «Рад буду помочь, выбери команду:» и список команд с `/joke` и `/dog` | ⏳ |
| 3 | `/joke` | 😄 случайная шутка | ⏳ |
| 4 | `/joke programming` | 😄 шутка про программирование | ⏳ |
| 5 | `/joke@HeyBroTalksBot PROGRAMMING` | 😄 шутка про программирование | ⏳ |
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
| 17 | `/dog` | Фото собаки картинкой, без подписи | ⏳ |
| 18 | `/dog` второй раз | Ещё одно фото, обычно другое | ⏳ |
| 19 | `/Dog@HeyBroTalksBot` | Фото собаки | ⏳ |
| 20 | `/dog пожалуйста` | Фото собаки, слово игнорируется | ⏳ |
| 21 | `/dog` при неверном `DOG_API_BASE_URL` | «⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.» | ⏳ |
| 22 | Telegram отклонил фото | «⚠️ Не получилось отправить фото, попробуй ещё раз.» | ⏳ |
| 23 | `/joke` после п. 21 | Шутка, бот работает дальше | ⏳ |

Статусы: ✅ пройдено, ❌ не пройдено, ⏳ не проверено.

## Скриншот диалога

TODO: скриншот диалога из продакшена с `/joke`, `/joke programming`, `/dog` и ответами бота (`docs/screenshot.png`).
