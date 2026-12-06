import {Hono} from "hono";
import {config} from "../config.mjs";
import {telegramApiClient} from "../adapters/telegram-api.client.mjs";
import {startUseCase} from "../application/start.use-case.mjs";
import {weatherUseCase} from "../application/weather.use-case.mjs";
import {convertUseCase} from "../application/convert.use-case.mjs";

export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post("/webhook", async (c) => {
    if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== config.webhookSecret) {
        return c.json({message: "Unauthorized"}, 401);
    }

    let update;

    try {
        update = await c.req.json();
    } catch {
        return c.json({message: "Invalid JSON"}, 400);
    }

    const message = update?.message;

    if (!message?.chat?.id) {
        return c.json({});
    }

    const text = typeof message.text === "string" ? message.text.trim() : "";

    const match = text.match(/^\/(start|weather|convert)(?:@[a-zA-Z0-9_]+)?(?:\s+([\s\S]*))?$/i);

    console.log(`Update ${update.update_id}: ${match ? `/${match[1].toLowerCase()}` : "unknown"}`);

    let reply;

    if (!match) {
        reply = "Неизвестная команда. Отправьте /start, чтобы увидеть список команд.";
    } else if (match[1].toLowerCase() === "start") {
        reply = startUseCase.execute();
    } else if (match[1].toLowerCase() === "weather") {
        reply = await weatherUseCase.execute(match[2] ?? "");
    } else {
        reply = await convertUseCase.execute(match[2] ?? "");
    }

    try {
        await telegramApiClient.sendMessage(message.chat.id, reply);
    } catch (error) {
        console.error("Failed to send Telegram message:", error.message);
        return c.json({message: "Failed to send message"}, 500);
    }

    return c.json({});
});
