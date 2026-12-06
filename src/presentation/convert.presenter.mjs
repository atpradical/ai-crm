export const convertPresenter = {
    present({amount, currency, converted, rate, date}) {
        const formatted = new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 2}).format(converted);
        if (!rate) return `${amount} ${currency} = ${formatted} USD`;
        return `${amount} ${currency} ≈ ${formatted} USD\nКурс: 1 ${currency} = ${rate} USD (${date})`;
    },

    presentUsage() {
        return "Укажите сумму и код валюты: /convert 100 EUR";
    },

    presentAmountOutOfRange() {
        return "Укажите сумму больше нуля и не больше 1000000000000.";
    },

    presentCurrencyNotFound() {
        return "Не удалось найти курс этой валюты. Проверьте код, например EUR.";
    },

    presentServiceError() {
        return "Не удалось получить курс валют. Попробуйте позже.";
    },
};
