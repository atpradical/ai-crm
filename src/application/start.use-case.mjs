import {startPresenter} from "../presentation/start.presenter.mjs";

export const startUseCase = {
    execute() {
        return startPresenter.present();
    },
};
