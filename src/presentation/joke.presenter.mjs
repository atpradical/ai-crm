const FORMAT_HINT = "Формат: /joke или /joke <категория>\nНапример: /joke programming";

export const jokePresenter = {
    present(joke) {
        if (joke.type === "twopart") return `😄 ${joke.setup}\n\n${joke.delivery}`;
        return `😄 ${joke.joke}`;
    },

    presentNotUnderstood() {
        return `🤔 Не понял запрос.\n${FORMAT_HINT}`;
    },

    presentCategoryNotFound(category) {
        return `❌ Не нашёл шуток в категории «${category}».\n${FORMAT_HINT}`;
    },

    presentServiceError() {
        return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
    },
};
