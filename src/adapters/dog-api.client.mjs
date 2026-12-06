import {config} from "../config.mjs";

export const dogApiClient = {
    async getRandomImageUrl() {

        const response = await fetch(`${config.dogApiBaseUrl}/breeds/image/random`, {signal: AbortSignal.timeout(10000)});

        if (!response.ok) {
            throw new Error(`Dog CEO returned HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data?.status !== "success" || typeof data.message !== "string" || !data.message.startsWith("https://")) {
            throw new Error("Invalid dog image response");
        }

        return data.message;
    },
};
