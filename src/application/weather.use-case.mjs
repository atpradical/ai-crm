import {weatherApiClient} from "../adapters/weather-api.client.mjs";
import {weatherPresenter} from "../presentation/weather.presenter.mjs";

export const weatherUseCase = {
    async execute(args) {

        const city = args.trim();

        if (!city || city.length > 100) return weatherPresenter.presentUsage();

        try {
            const weather = await weatherApiClient.getCurrent(city);

            if (!weather) return weatherPresenter.presentCityNotFound();

            return weatherPresenter.present(weather);
        } catch {
            return weatherPresenter.presentServiceError();
        }
    },
};
