export const weatherPresenter = {
    present(weather) {
        return `Погода сейчас: ${weather.city}${weather.country ? `, ${weather.country}` : ""}\n🌡 ${weather.temperature} °C, ${weather.condition}`;
    },

    presentUsage() {
        return "Укажите город: /weather Минск";
    },

    presentCityNotFound() {
        return "Не удалось найти этот город. Проверьте название и попробуйте ещё раз.";
    },

    presentServiceError() {
        return "Не удалось получить погоду. Попробуйте позже.";
    },
};
