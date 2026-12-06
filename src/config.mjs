function requireEnv(name) {
    const value = process.env[name]?.trim();
    if (!value) {
        throw new Error(`Missing required environment variable ${name}. See .env.example`);
    }
    return value;
}

function readOptionalUrl(name, defaultValue) {
    return (process.env[name]?.trim() || defaultValue).replace(/\/$/, "");
}

function readWebhookBaseUrl() {
    const value = process.env.WEBHOOK_BASE_URL?.trim() || process.env.RENDER_EXTERNAL_URL?.trim();
    if (!value?.startsWith("https://")) {
        throw new Error("Set WEBHOOK_BASE_URL to a public HTTPS URL (RENDER_EXTERNAL_URL is used on Render)");
    }
    return value.replace(/\/$/, "");
}

export const config = {
    port: Number(process.env.PORT ?? 3002),
    telegramToken: requireEnv("TELEGRAM_TOKEN"),
    webhookSecret: requireEnv("WEBHOOK_SECRET"),
    weatherApiKey: requireEnv("WEATHER_API_KEY"),
    webhookBaseUrl: readWebhookBaseUrl(),
    jokeApiBaseUrl: readOptionalUrl("JOKE_API_BASE_URL", "https://v2.jokeapi.dev"),
    dogApiBaseUrl: readOptionalUrl("DOG_API_BASE_URL", "https://dog.ceo/api"),
};
