import {serve} from "@hono/node-server";
import {httpApp} from "./presentation/http-app.mjs";
import {telegramApiClient} from "./adapters/telegram-api-client.mjs";

const port = Number(process.env.PORT ?? 3002);
const webhookBaseUrl = process.env.WEBHOOK_BASE_URL;

if (!webhookBaseUrl || !webhookBaseUrl.startsWith("https://")) {
    throw new Error("Set WEBHOOK_BASE_URL to the HTTPS tunnel URL");
}

serve({fetch: httpApp.fetch, port}, async (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
    try {
        await telegramApiClient.setWebhook(`${webhookBaseUrl.replace(/\/$/, "")}/telegram/webhook`);
        console.log("Telegram webhook registered");
    } catch (error) {
        console.error("Failed to register Telegram webhook:", error.message);
    }
});
