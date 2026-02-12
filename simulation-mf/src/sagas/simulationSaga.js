import { call, put, takeLatest, select } from 'redux-saga/effects';

// Mock calculation API
const calculatePensionAPI = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const { currentAge, retirementAge, monthlyContribution, expectedReturn } = params;
      const years = retirementAge - currentAge;
      const months = years * 12;
      const monthlyRate = expectedReturn / 100 / 12;

      // Future value of annuity calculation
      const futureValue = monthlyContribution *
        ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

      resolve({
        totalContributions: monthlyContribution * months,
        projectedValue: Math.round(futureValue),
        years: years,
        monthlyPension: Math.round(futureValue / (years * 12 * 0.8)), // Approximate monthly pension
      });
    }, 1500);
  });
};

function* calculateSimulation() {
  try {
    const state = yield select((state) => state.simulation || {});
    const params = {
      currentAge: state.currentAge,
      retirementAge: state.retirementAge,
      monthlyContribution: state.monthlyContribution,
      expectedReturn: state.expectedReturn,
    };

    const result = yield call(calculatePensionAPI, params);
    yield put({ type: 'SIMULATION_CALCULATE_SUCCESS', payload: result });
  } catch (error) {
    yield put({ type: 'SIMULATION_CALCULATE_FAILURE', payload: error.message });
  }
}

function* simulationSaga() {
  yield takeLatest('SIMULATION_CALCULATE_REQUEST', calculateSimulation);
}

export default simulationSaga;
