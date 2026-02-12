// Dynamic store utilities for manual reducer injection
export const attachDynamicReducer = (store, name, reducer) => {
  if (store.injectReducer) {
    store.injectReducer(name, reducer);
  }
};

export const detachDynamicReducer = (store, name) => {
  if (store.asyncReducers && store.asyncReducers[name]) {
    delete store.asyncReducers[name];
    // Note: In a production app, you might want to trigger a reducer replacement here
  }
};
