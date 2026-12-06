import {dogApiClient} from "../adapters/dog-api.client.mjs";
import {telegramApiClient} from "../adapters/telegram-api.client.mjs";
import {dogPresenter} from "../presentation/dog.presenter.mjs";

export const dogUseCase = {
    // Sends the photo itself; returns a text reply only when something failed, otherwise null.
    async execute(chatId) {

        let photoUrl;

        try {
            photoUrl = await dogApiClient.getRandomImageUrl();
        } catch {
            return dogPresenter.presentServiceError();
        }

        try {
            await telegramApiClient.sendPhoto(chatId, photoUrl);
            return null;
        } catch (error) {
            console.error("Failed to send dog photo:", error.message);
            return dogPresenter.presentSendPhotoError();
        }
    },
};
