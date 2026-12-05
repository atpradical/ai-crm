import {TELEGRAM_TOKEN, WEBHOOK_SECRET} from "../token.mjs";

export const telegramApiClient = {
    async call(method, body) {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/${method}`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(10000),
        });
        const data = await response.json();
        if (!response.ok || !data.ok) {
            throw new Error(`Telegram ${method} failed (HTTP ${response.status})`);
        }
        return data.result;
    },

    async sendMessage(chatId, text) {
        return this.call("sendMessage", {chat_id: chatId, text});
    },

    async setWebhook(url) {
        return this.call("setWebhook", {url, secret_token: WEBHOOK_SECRET});
    },
};
