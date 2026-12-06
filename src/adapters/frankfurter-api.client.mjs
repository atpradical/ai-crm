export const frankfurterApiClient = {
    async getUsdRate(currency) {

        const url = new URL("https://api.frankfurter.dev/v2/rates");

        url.search = new URLSearchParams({base: currency, quotes: "USD"});

        const response = await fetch(url, {signal: AbortSignal.timeout(10000)});

        if (response.status === 404 || response.status === 400 || response.status === 422) {
            return null;
        }

        if (!response.ok) {
            throw new Error(`Frankfurter returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid exchange rate response");
        }

        if (data.length === 0) {
            return null;
        }

        const item = data.find((rate) => rate.base === currency && rate.quote === "USD");

        if (!item || !Number.isFinite(item.rate) || item.rate <= 0 || typeof item.date !== "string") {
            throw new Error("Invalid exchange rate response");
        }

        return {rate: item.rate, date: item.date};
    },
};

