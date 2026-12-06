import {jokeApiClient} from "../adapters/joke-api.client.mjs";
import {jokePresenter} from "../presentation/joke.presenter.mjs";

export const jokeUseCase = {
    async execute(args) {

        const words = args.trim().split(/\s+/).filter(Boolean);

        if (words.length > 1 || words[0]?.length > 50) return jokePresenter.presentNotUnderstood();

        const category = words[0] ?? "Any";

        try {
            const joke = await jokeApiClient.getJoke(category);

            if (!joke) return jokePresenter.presentCategoryNotFound(category);

            return jokePresenter.present(joke);
        } catch {
            return jokePresenter.presentServiceError();
        }
    },
};
