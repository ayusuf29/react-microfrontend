import { call, put, takeLatest } from 'redux-saga/effects';

// Mock API call
const fetchProfileAPI = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: 1,
        name: 'John Doe',
        email: 'john.doe@example.com',
        age: 35,
        pensionPlan: 'Premium',
      });
    }, 1000);
  });
};

const updateProfileAPI = async (data) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(data);
    }, 1000);
  });
};

function* fetchProfile() {
  try {
    const profile = yield call(fetchProfileAPI);
    yield put({ type: 'PROFILE_FETCH_SUCCESS', payload: profile });
  } catch (error) {
    yield put({ type: 'PROFILE_FETCH_FAILURE', payload: error.message });
  }
}

function* updateProfile(action) {
  try {
    const updatedProfile = yield call(updateProfileAPI, action.payload);
    yield put({ type: 'PROFILE_UPDATE_SUCCESS', payload: updatedProfile });
  } catch (error) {
    yield put({ type: 'PROFILE_UPDATE_FAILURE', payload: error.message });
  }
}

function* profileSaga() {
  yield takeLatest('PROFILE_FETCH_REQUEST', fetchProfile);
  yield takeLatest('PROFILE_UPDATE_REQUEST', updateProfile);
}

export default profileSaga;
