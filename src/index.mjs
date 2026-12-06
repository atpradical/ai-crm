import {serve} from "@hono/node-server";
import {config} from "./config.mjs";
import {httpApp} from "./presentation/http.app.mjs";
import {telegramApiClient} from "./adapters/telegram-api.client.mjs";

serve({fetch: httpApp.fetch, port: config.port}, async (info) => {
    console.log(`Server is running on port ${info.port}`);
    try {
        await telegramApiClient.setWebhook(`${config.webhookBaseUrl}/telegram/webhook`);
        console.log("Telegram webhook registered ");
    } catch (error) {
        console.error("Failed to register Telegram webhook:", error.message);
    }
});
