import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import ProfileView from './components/ProfileView';
import profileReducer from './reducers/profileReducer';
import profileSaga from './sagas/profileSaga';

let root = null;
let containerDiv = null;

const mount = (el, store) => {
  // Inject the reducer dynamically into the store
  if (store.injectReducer) {
    store.injectReducer('profile', profileReducer);
  }

  // Run the saga
  if (store.runSaga) {
    store.runSaga(profileSaga);
  }

  // Create a child div to avoid React conflicts
  containerDiv = document.createElement('div');
  el.appendChild(containerDiv);

  root = ReactDOM.createRoot(containerDiv);
  root.render(
    <Provider store={store}>
      <ProfileView />
    </Provider>
  );
};

const unmount = (el) => {
  if (root) {
    root.unmount();
    root = null;
  }
  if (containerDiv && containerDiv.parentNode) {
    containerDiv.parentNode.removeChild(containerDiv);
    containerDiv = null;
  }
};

// Export as default for webpack library export
export default { mount, unmount };
