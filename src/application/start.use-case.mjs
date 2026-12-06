import {startPresenter} from "../presentation/start.presenter.mjs";

export const startUseCase = {
    execute(firstName) {
        return startPresenter.present(firstName);
    },
};
