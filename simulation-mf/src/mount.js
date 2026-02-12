import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import SimulationView from './components/SimulationView';
import simulationReducer from './reducers/simulationReducer';
import simulationSaga from './sagas/simulationSaga';

let root = null;
let containerDiv = null;

const mount = (el, store) => {
  // Inject the reducer dynamically into the store
  if (store.injectReducer) {
    store.injectReducer('simulation', simulationReducer);
  }

  // Run the saga
  if (store.runSaga) {
    store.runSaga(simulationSaga);
  }

  // Create a child div to avoid React conflicts
  containerDiv = document.createElement('div');
  el.appendChild(containerDiv);

  root = ReactDOM.createRoot(containerDiv);
  root.render(
    <Provider store={store}>
      <SimulationView />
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
