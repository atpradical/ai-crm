export const convertPresenter = {
    present({amount, from, to, converted, rate, date}) {
        const formatted = new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 2}).format(converted);
        if (!rate) return `${amount} ${from} = ${formatted} ${to}`;
        return `${amount} ${from} ≈ ${formatted} ${to}\nКурс: 1 ${from} = ${rate} ${to} (${date})`;
    },

    presentUsage() {
        return "Укажите сумму и две валюты: /convert 100 USD EUR";
    },

    presentAmountOutOfRange() {
        return "Укажите сумму больше нуля и не больше 1000000000000.";
    },

    presentCurrencyNotFound() {
        return "Не удалось найти курс для этих валют. Проверьте коды, например USD и EUR.";
    },

    presentServiceError() {
        return "Не удалось получить курс валют. Попробуйте позже.";
    },
};
