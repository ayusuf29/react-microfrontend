import { createStore, combineReducers, applyMiddleware } from 'redux';
import createSagaMiddleware from 'redux-saga';

const sagaMiddleware = createSagaMiddleware();

// Dynamic reducer registry
const staticReducers = {
  _placeholder: (state = {}) => state,
};

function createReducer(asyncReducers) {
  return combineReducers({
    ...staticReducers,
    ...asyncReducers,
  });
}

export default function configureStore(preloadedState) {
  const store = createStore(
    createReducer(),
    preloadedState,
    applyMiddleware(sagaMiddleware)
  );

  // Add dynamic reducer registry
  store.asyncReducers = {};

  // Add method to dynamically inject reducers
  store.injectReducer = (key, reducer) => {
    store.asyncReducers[key] = reducer;
    store.replaceReducer(createReducer(store.asyncReducers));
    return store;
  };

  // Add method to run sagas
  store.runSaga = sagaMiddleware.run;

  return store;
}
