import {Hono} from "hono";
import {config} from "../config.mjs";
import {telegramApiClient} from "../adapters/telegram-api.client.mjs";
import {startUseCase} from "../application/start.use-case.mjs";
import {weatherUseCase} from "../application/weather.use-case.mjs";
import {convertUseCase} from "../application/convert.use-case.mjs";
import {jokeUseCase} from "../application/joke.use-case.mjs";
import {dogUseCase} from "../application/dog.use-case.mjs";
import {defaultReplyPresenter} from "./default-reply.presenter.mjs";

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

    const match = text.match(/^\/(start|weather|convert|joke|dog)(?:@[a-zA-Z0-9_]+)?(?:\s+([\s\S]*))?$/i);

    const command = match?.[1].toLowerCase();
    const args = match?.[2] ?? "";

    console.log(`Update ${update.update_id}: ${command ? `/${command}` : "default reply"}`);

    let reply;

    if (!command) {
        reply = defaultReplyPresenter.present();
    } else if (command === "start") {
        reply = startUseCase.execute(message.from?.first_name);
    } else if (command === "weather") {
        reply = await weatherUseCase.execute(args);
    } else if (command === "convert") {
        reply = await convertUseCase.execute(args);
    } else if (command === "joke") {
        reply = await jokeUseCase.execute(args);
    } else {
        reply = await dogUseCase.execute(message.chat.id);
    }

    if (!reply) return c.json({});

    try {
        await telegramApiClient.sendMessage(message.chat.id, reply);
    } catch (error) {
        // Still answer 200: a non-2xx makes Telegram redeliver the update, so old replies arrive late.
        console.error(`Failed to send reply to update ${update.update_id}:`, error.message);
    }

    return c.json({});
});
