import {frankfurterApiClient} from "../adapters/frankfurter-api-client.mjs";

export const convertUseCase = {
    async execute(args) {

        const parts = args.trim().split(/\s+/);

        if (parts.length !== 2 || !/^\d+(?:[.,]\d+)?$/.test(parts[0]) || !/^[a-zA-Z]{3}$/.test(parts[1])) {
            return "Укажите сумму и код валюты: /convert 100 EUR";
        }

        const amount = Number(parts[0].replace(",", "."));

        const currency = parts[1].toUpperCase();

        if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12) {
            return "Укажите сумму больше нуля и не больше 1000000000000.";
        }

        if (currency === "USD") return `${amount} USD = ${amount} USD`;

        try {

            const result = await frankfurterApiClient.getUsdRate(currency);

            if (!result) {
                return "Не удалось найти курс этой валюты. Проверьте код, например EUR.";
            }

            const converted = new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 2}).format(amount * result.rate);

            return `${amount} ${currency} ≈ ${converted} USD\nКурс: 1 ${currency} = ${result.rate} USD (${result.date})`;
        } catch {
            return "Не удалось получить курс валют. Попробуйте позже.";
        }
    },
};
