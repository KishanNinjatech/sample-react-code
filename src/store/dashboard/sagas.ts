import { AxiosResponse } from "axios";
import { createSliceSaga } from "../saga-helper";
import { DashboardReducerAction } from "./slice";
import { call, put } from "redux-saga/effects";
import { getDashboardDataService } from "../../services/dashboardServices";

// SAGA FLOW EXAMPLE FOR FUTURE API INTEGRATION
let currentController: AbortController | null = null;

const saga = createSliceSaga({
  name: "dashboard-saga-state",
  caseSagas: {
    *getDashboardDataSaga(action: {
      payload: {
        startDate: Date;
        endDate: Date;
        platform: string;
        ad_account_id: null | string;
      };
    }): Generator<any, void, any> {
      // Cancel the previous request
      if (currentController) {
        currentController.abort();
      }

      // Create a new controller for this request
      currentController = new AbortController();

      try {
        yield put(DashboardReducerAction.setIsLoading(true));
        const { data, status }: AxiosResponse = yield call(
          getDashboardDataService,
          action.payload,
          currentController.signal
        );
        if (status === 200) {
          yield put(DashboardReducerAction.setDashboardData(data));
        }
      } catch (error: any) {
        if (error.name === "CanceledError" || error.code === "ERR_CANCELED") {
          console.log("Dashboard API call canceled");
        } else {
          console.error("Dashboard API failed:", error);
        }
      } finally {
        yield put(DashboardReducerAction.setIsLoading(false));
      }
    },
  },
  sagaType: "takeEvery",
});

export const {
  actions: DashboardSagaAction,
  saga: DashboardSaga,
  name: DashboardSagaName,
} = saga;
