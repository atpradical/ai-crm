import {frankfurterApiClient} from "../adapters/frankfurter-api.client.mjs";
import {convertPresenter} from "../presentation/convert.presenter.mjs";

export const convertUseCase = {
    async execute(args) {

        const parts = args.trim().split(/\s+/);

        if (parts.length !== 2 || !/^\d+(?:[.,]\d+)?$/.test(parts[0]) || !/^[a-zA-Z]{3}$/.test(parts[1])) {
            return convertPresenter.presentUsage();
        }

        const amount = Number(parts[0].replace(",", "."));

        const currency = parts[1].toUpperCase();

        if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12) {
            return convertPresenter.presentAmountOutOfRange();
        }

        if (currency === "USD") return convertPresenter.present({amount, currency, converted: amount});

        try {

            const result = await frankfurterApiClient.getUsdRate(currency);

            if (!result) return convertPresenter.presentCurrencyNotFound();

            return convertPresenter.present({amount, currency, converted: amount * result.rate, rate: result.rate, date: result.date});
        } catch {
            return convertPresenter.presentServiceError();
        }
    },
};
