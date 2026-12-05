import {WEATHER_API_KEY} from "../token.mjs";

export const weatherApiClient = {
    async getCurrent(city) {

        const url = new URL("https://api.weatherapi.com/v1/current.json");

        url.search = new URLSearchParams({key: WEATHER_API_KEY, q: city, lang: "ru", aqi: "no"});

        const response = await fetch(url, {signal: AbortSignal.timeout(10000)});

        if (!response.ok) {
            const data = await response.json().catch(() => null);
            if (data?.error?.code === 1006) return null;
            throw new Error(`Weather API returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (typeof data.location?.name !== "string" || !Number.isFinite(data.current?.temp_c) || typeof data.current?.condition?.text !== "string") {
            throw new Error("Invalid weather response");
        }

        return {
            city: data.location.name,
            country: data.location.country,
            temperature: data.current.temp_c,
            condition: data.current.condition.text
        };
    },
};
