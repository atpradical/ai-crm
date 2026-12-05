import {weatherApiClient} from "../adapters/weather-api-client.mjs";

export const weatherUseCase = {
    async execute(args) {

        const city = args.trim();

        if (!city || city.length > 100) return "Укажите город: /weather Минск";

        try {
            const weather = await weatherApiClient.getCurrent(city);

            if (!weather) return "Не удалось найти этот город. Проверьте название и попробуйте ещё раз.";

            return `Погода сейчас: ${weather.city}${weather.country ? `, ${weather.country}` : ""}\n🌡 ${weather.temperature} °C, ${weather.condition}`;
        } catch {
            return "Не удалось получить погоду. Попробуйте позже.";
        }
    },
};
