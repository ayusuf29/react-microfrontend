# React Microfrontend Architecture - Complete Workflow Explanation

## Overview
This document explains the complete workflow from the host application loading to the microfrontend UI rendering. Think of this like a Flutter app where different widgets can be loaded from different projects, but here entire React applications (microfrontends) are loaded dynamically into a main React app (host).

---

## Architecture Components

### 1. Host Application (Port 3000)
The main container that loads and displays microfrontends.

### 2. Profile Microfrontend (Port 3001)
A separate React app that manages user profile data.

### 3. Simulation Microfrontend (Port 3002)
A separate React app that manages pension simulation data.

### 4. Shared State (Redux Store)
A global state management system that all microfrontends share. Think of this like a global variable storage that all components can read from and write to.

---

## Detailed Workflow - Line by Line Explanation

## PHASE 1: HOST APPLICATION INITIALIZATION

### Step 1: Webpack Configuration (`host/webpack.config.js`)

**Lines 5-14: Bundle Configuration**
```javascript
entry: './src/index.js',
output: {
  path: path.resolve(__dirname, 'dist'),
  filename: 'bundle.js',
  clean: true,
  library: {
    name: 'HostApp',
    type: 'var',
  },
},
```
- **Line 5**: Tells Webpack to start building from `index.js` (the entry point)
- **Lines 6-9**: All JavaScript code will be combined into one file called `bundle.js` in the `dist` folder
- **Lines 10-13**: Exposes the bundle as a global variable named `HostApp` (this is like making a public API that can be accessed from anywhere)

**Lines 16-27: Development Server Setup**
```javascript
devServer: {
  static: {
    directory: path.join(__dirname, 'dist'),
  },
  port: 3000,
  hot: true,
  open: true,
  historyApiFallback: true,
  headers: {
    'Access-Control-Allow-Origin': '*',
  },
},
```
- **Line 20**: Host runs on port 3000
- **Line 21**: Hot reload enabled (auto-refresh when code changes)
- **Line 22**: Browser opens automatically
- **Lines 24-26**: CORS headers allow microfrontends from other ports to communicate with the host (security permission)

**Lines 28-44: JavaScript Processing**
```javascript
module: {
  rules: [
    {
      test: /\.(js|jsx)$/,
      exclude: /node_modules/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: [
            '@babel/preset-env',
            ['@babel/preset-react', { runtime: 'automatic', importSource: '@emotion/react' }],
          ],
        },
      },
    },
  ],
},
```
- **Lines 30-31**: Find all `.js` and `.jsx` files (React component files)
- **Line 32**: Skip node_modules folder
- **Line 34**: Use Babel to convert modern JavaScript and JSX (React syntax) into code that browsers understand
- **Line 38**: `@babel/preset-react` converts JSX (HTML-like syntax in JavaScript) to regular JavaScript
- **Line 38**: `@emotion/react` enables CSS-in-JS styling (writing CSS directly in JavaScript)

---

### Step 2: Host Application Entry Point (`host/src/index.js`)

**Line 2: Expose Dependencies**
```javascript
import './expose-dependencies';
```
- **This is CRITICAL**: Before anything else, the host makes React, Redux, and other libraries available globally so microfrontends can use them

**Lines 4-8: Import Core Libraries**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import configureStore from './store/configureStore';
```
- **Line 4**: React is the UI library (like Flutter framework)
- **Line 5**: ReactDOM renders React components to the browser DOM (the actual HTML)
- **Line 6**: Provider connects Redux store to React components (makes the state available everywhere)
- **Line 7**: The main App component
- **Line 8**: Store configuration function

**Line 10: Create Redux Store**
```javascript
const store = configureStore();
```
- Creates a central data store where all application state lives
- Think of this like a database that exists in memory

**Lines 12-19: Render Application**
```javascript
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
```
- **Line 12**: Find the `<div id="root">` in HTML and prepare it for React
- **Line 14**: `<React.StrictMode>` enables development warnings
- **Line 15**: `<Provider store={store}>` makes the Redux store available to all child components
- **Line 16**: Renders the main App component

---

### Step 3: Expose Dependencies Globally (`host/src/expose-dependencies.js`)

**Lines 2-7: Import Libraries**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import * as Redux from 'redux';
import * as ReactRedux from 'react-redux';
import * as ReduxSaga from 'redux-saga';
import * as ReduxSagaEffects from 'redux-saga/effects';
```
- Imports all the libraries that microfrontends will need

**Lines 9-14: Attach to Global Window Object**
```javascript
window.React = React;
window.ReactDOM = ReactDOM;
window.Redux = Redux;
window.ReactRedux = ReactRedux;
window.ReduxSaga = ReduxSaga;
window.ReduxSaga.effects = ReduxSagaEffects;
```
- **CRUCIAL**: Attaches libraries to `window` (global scope in browser)
- Now microfrontends can access `window.React` instead of bundling React themselves
- This prevents multiple versions of React from loading (which would cause errors)
- **Analogy**: Like providing shared tools in a workshop instead of each person bringing their own tools

---

### Step 4: Configure Redux Store (`host/src/store/configureStore.js`)

**Lines 1-4: Import Redux Tools**
```javascript
import { createStore, combineReducers, applyMiddleware } from 'redux';
import createSagaMiddleware from 'redux-saga';

const sagaMiddleware = createSagaMiddleware();
```
- **Line 1**: Redux core functions for creating store
- **Line 2**: Redux-Saga for handling side effects (async operations like API calls)
- **Line 4**: Creates saga middleware instance

**Lines 6-16: Dynamic Reducer System**
```javascript
const staticReducers = {
  _placeholder: (state = {}) => state,
};

function createReducer(asyncReducers) {
  return combineReducers({
    ...staticReducers,
    ...asyncReducers,
  });
}
```
- **Lines 7-9**: Placeholder reducer (needed because Redux requires at least one reducer)
- **Lines 11-16**: `createReducer` function combines static and dynamic reducers
- **Dynamic reducers** can be added later by microfrontends (this is the key to the architecture)

**Lines 18-23: Create Store**
```javascript
export default function configureStore(preloadedState) {
  const store = createStore(
    createReducer(),
    preloadedState,
    applyMiddleware(sagaMiddleware)
  );
```
- **Line 19**: Creates Redux store with initial reducers
- **Line 22**: Applies saga middleware (enables saga functionality)

**Lines 25-33: Add Dynamic Features**
```javascript
  store.asyncReducers = {};

  store.injectReducer = (key, reducer) => {
    store.asyncReducers[key] = reducer;
    store.replaceReducer(createReducer(store.asyncReducers));
    return store;
  };

  store.runSaga = sagaMiddleware.run;
```
- **Line 26**: Storage for dynamically added reducers
- **Lines 29-32**: `injectReducer` method allows microfrontends to add their own reducers at runtime
  - **Line 30**: Store the reducer with a key (e.g., 'profile')
  - **Line 31**: Replace the store's reducer with a new combined version that includes the new reducer
- **Line 36**: `runSaga` method allows microfrontends to run their sagas

**WHY THIS IS IMPORTANT**: Without this, each microfrontend would need its own separate Redux store, and they couldn't share state. This design allows all microfrontends to share one store dynamically.

---

### Step 5: Render Main App Component (`host/src/App.js`)

**Lines 1-4: Imports**
```javascript
/** @jsxImportSource @emotion/react */
import React from 'react';
import { css } from '@emotion/react';
import MicroFrontendLoader from './loader/MicroFrontendLoader';
```
- **Line 1**: Tells the compiler to use Emotion for JSX (CSS-in-JS)
- **Line 3**: `css` function for creating styled components
- **Line 4**: Component that loads microfrontends

**Lines 6-28: Styling**
```javascript
const appStyle = css`
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;
```
- CSS styles defined in JavaScript (similar to Flutter's inline styling)
- Each `css` template creates a style object

**Lines 30-56: App Component**
```javascript
function App() {
  return (
    <div css={appStyle}>
      <header css={headerStyle}>
        <h1>Pension Microfrontend Host</h1>
      </header>

      <div css={sectionStyle}>
        <h2>Profile Microfrontend</h2>
        <MicroFrontendLoader
          name="ProfileMF"
          host="http://localhost:3001"
          mountPath="remoteEntry.js"
        />
      </div>

      <div css={sectionStyle}>
        <h2>Simulation Microfrontend</h2>
        <MicroFrontendLoader
          name="SimulationMF"
          host="http://localhost:3002"
          mountPath="remoteEntry.js"
        />
      </div>
    </div>
  );
}
```
- **Lines 37-44**: Loads Profile microfrontend
  - **name**: Global variable name to access the microfrontend
  - **host**: Where the microfrontend is running
  - **mountPath**: The JavaScript file to load
- **Lines 46-53**: Loads Simulation microfrontend (same pattern)

---

## PHASE 2: MICROFRONTEND LOADING

### Step 6: MicroFrontend Loader Component (`host/src/loader/MicroFrontendLoader.js`)

**Lines 1-9: Setup**
```javascript
import React, { useEffect, useRef, useState } from 'react';
import { useStore } from 'react-redux';

const MicroFrontendLoader = ({ name, host, mountPath }) => {
  const containerRef = useRef(null);
  const store = useStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(false);
```
- **Line 5**: `containerRef` holds a reference to the DOM element where the microfrontend will render
- **Line 6**: Gets the Redux store to pass to microfrontends
- **Lines 7-8**: Loading and error states
- **Line 9**: Tracks if microfrontend is already mounted

**Lines 11-18: Check Container Ready**
```javascript
  useEffect(() => {
    const loadMicroFrontend = async () => {
      if (!containerRef.current) {
        console.log(`Container not ready for ${name}, waiting...`);
        return;
      }
```
- **Line 11**: `useEffect` runs after the component renders
- **Lines 14-17**: If the DOM element isn't ready yet, wait

**Lines 20-29: Check If Already Loaded**
```javascript
      try {
        console.log(`Loading microfrontend ${name} from ${host}/${mountPath}`);

        if (window[name] && window[name].mount && !mountedRef.current) {
          console.log(`${name} already loaded, mounting...`);
          window[name].mount(containerRef.current, store);
          mountedRef.current = true;
          setLoading(false);
          return;
        }
```
- **Line 23**: Checks if `window.ProfileMF` exists (microfrontend already loaded)
- **Line 25**: If exists, just mount it (don't load the script again)
- **Line 25**: Calls the microfrontend's `mount` function, passing the container and store

**Lines 36-40: Create Script Tag**
```javascript
        const script = document.createElement('script');
        script.src = `${host}/${mountPath}`;
        script.crossOrigin = 'anonymous';

        script.onload = () => {
```
- **Line 37**: Creates a `<script>` tag dynamically
- **Line 38**: Sets the source to `http://localhost:3001/remoteEntry.js`
- **Line 39**: CORS setting for cross-origin loading

**Lines 41-60: After Script Loads**
```javascript
        script.onload = () => {
          console.log(`${name} script loaded successfully`);
          setTimeout(() => {
            if (window[name] && window[name].mount && containerRef.current) {
              console.log(`Mounting ${name}...`);
              window[name].mount(containerRef.current, store);
              mountedRef.current = true;
              setLoading(false);
            } else {
              const err = `${name} loaded but mount function not found or container missing`;
              console.error(err, {
                windowName: !!window[name],
                mount: !!(window[name] && window[name].mount),
                container: !!containerRef.current,
              });
              setError(err);
              setLoading(false);
            }
          }, 0);
        };
```
- **Line 44**: Wait one tick for script to fully evaluate
- **Line 45**: Check if `window.ProfileMF.mount` exists
- **Line 47**: Call the mount function with container and store
- **Lines 50-58**: Error handling if mount function not found

**Lines 63-68: Error Handling**
```javascript
        script.onerror = (e) => {
          const err = `Failed to load script from ${host}/${mountPath}`;
          console.error(err, e);
          setError(err);
          setLoading(false);
        };
```
- If script fails to load (network error, 404, etc.), show error

**Line 70: Add Script to Document**
```javascript
        document.head.appendChild(script);
```
- Adds the `<script>` tag to the page, which triggers the browser to download and execute it

**Lines 80-87: Cleanup (Unmount)**
```javascript
    return () => {
      if (window[name] && window[name].unmount && containerRef.current && mountedRef.current) {
        console.log(`Unmounting ${name}...`);
        window[name].unmount(containerRef.current);
        mountedRef.current = false;
      }
    };
  }, [name, host, mountPath, store]);
```
- **Lines 80-87**: Cleanup function runs when component unmounts
- Calls the microfrontend's `unmount` function to properly clean up

**Lines 90-98: Render**
```javascript
  if (error) {
    return <div style={{ color: 'red' }}>Error loading {name}: {error}</div>;
  }

  return (
    <div ref={containerRef} style={{ minHeight: loading ? '100px' : 'auto' }}>
      {loading && <div>Loading {name}...</div>}
    </div>
  );
};
```
- **Line 95**: Creates the container div with a ref (React's way of getting DOM elements)
- This is where the microfrontend will render its UI

---

## PHASE 3: MICROFRONTEND CONFIGURATION

### Step 7: Profile Microfrontend Webpack Config (`profile-mf/webpack.config.js`)

**Lines 4-16: Output Configuration**
```javascript
  entry: './src/mount.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'remoteEntry.js',
    library: {
      name: 'ProfileMF',
      type: 'var',
      export: 'default',
    },
    clean: true,
    hotUpdateChunkFilename: 'hot/[id].[fullhash].hot-update.js',
    hotUpdateMainFilename: 'hot/[runtime].[fullhash].hot-update.json',
  },
```
- **Line 4**: Entry point is `mount.js` (contains mount/unmount functions)
- **Line 6**: Output file is `remoteEntry.js`
- **Lines 8-11**: Export as `window.ProfileMF` with the default export
- **CRUCIAL**: This means `mount.js`'s default export will be available as `window.ProfileMF`

**Lines 19-30: Development Server**
```javascript
  devServer: {
    static: {
      directory: path.join(__dirname, 'dist'),
    },
    port: 3001,
    hot: false,
    liveReload: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    },
  },
```
- **Line 23**: Runs on port 3001 (different from host)
- **Line 24**: HMR disabled (prevents conflicts when loaded into host)
- **Lines 26-30**: CORS headers allow host to load this script

**Lines 52-60: Externals (CRITICAL)**
```javascript
  externals: {
    react: 'React',
    'react-dom': 'ReactDOM',
    'react-dom/client': 'ReactDOM',
    redux: 'Redux',
    'react-redux': 'ReactRedux',
    'redux-saga': 'ReduxSaga',
    'redux-saga/effects': 'ReduxSaga.effects',
  },
```
- **VERY IMPORTANT**: These tell Webpack to NOT bundle these libraries
- Instead, look for them as global variables (`window.React`, `window.Redux`, etc.)
- When code says `import React from 'react'`, it will use `window.React` instead
- This prevents multiple copies of React and ensures host and microfrontends use the same instance

---

## PHASE 4: MICROFRONTEND MOUNT/UNMOUNT

### Step 8: Mount Script (`profile-mf/src/mount.js`)

**Lines 1-6: Imports**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import ProfileView from './components/ProfileView';
import profileReducer from './reducers/profileReducer';
import profileSaga from './sagas/profileSaga';
```
- **Lines 1-3**: These actually use `window.React`, `window.ReactDOM`, `window.ReactRedux` (because of externals config)
- **Lines 4-6**: The microfrontend's own code (component, reducer, saga)

**Lines 8-9: Module-Level Variables**
```javascript
let root = null;
let containerDiv = null;
```
- Store references to React root and container
- Needed for cleanup during unmount

**Lines 11-32: Mount Function**
```javascript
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
```
- **Line 11**: Receives container element and Redux store from host
- **Lines 13-15**: Injects the profile reducer into the shared store
  - This adds `state.profile` to the global Redux state
  - Now any component can access profile data via `state.profile`
- **Lines 18-20**: Starts the profile saga (for handling async operations)
- **Lines 23-24**: Creates a child div inside the container (prevents React conflicts)
- **Lines 26-31**: Creates React root and renders the ProfileView component with Redux provider

**WHY CHILD DIV?**: React doesn't like multiple roots managing the same DOM element. By creating a child div, we isolate this microfrontend's React instance.

**Lines 34-43: Unmount Function**
```javascript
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
```
- **Lines 35-38**: Unmounts React (removes all components)
- **Lines 39-42**: Removes the container div from DOM
- Cleans up to prevent memory leaks

**Lines 45-46: Export**
```javascript
export default { mount, unmount };
```
- Exports an object with mount and unmount functions
- Due to Webpack config (`export: 'default'`), this becomes `window.ProfileMF = { mount, unmount }`

---

## PHASE 5: STATE MANAGEMENT

### Step 9: Profile Reducer (`profile-mf/src/reducers/profileReducer.js`)

**Lines 1-5: Initial State**
```javascript
const initialState = {
  user: null,
  loading: false,
  error: null,
};
```
- Defines the initial structure of profile state
- **user**: Will hold profile data
- **loading**: True when fetching data
- **error**: Holds error messages

**Lines 7-47: Reducer Function**
```javascript
const profileReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'PROFILE_FETCH_REQUEST':
      return {
        ...state,
        loading: true,
        error: null,
      };
    case 'PROFILE_FETCH_SUCCESS':
      return {
        ...state,
        loading: false,
        user: action.payload,
      };
    case 'PROFILE_FETCH_FAILURE':
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    // ... more cases
    default:
      return state;
  }
};
```
- **Reducer**: A pure function that takes current state and an action, returns new state
- **Line 9**: When `PROFILE_FETCH_REQUEST` action is dispatched
  - Set loading to true
  - Clear any previous errors
- **Lines 15-20**: When `PROFILE_FETCH_SUCCESS` action is dispatched
  - Set loading to false
  - Store user data from `action.payload`
- **Lines 21-26**: When `PROFILE_FETCH_FAILURE` action is dispatched
  - Set loading to false
  - Store error message

**HOW IT WORKS**:
1. Component dispatches action: `dispatch({ type: 'PROFILE_FETCH_REQUEST' })`
2. Reducer sees the action and updates state accordingly
3. React re-renders components that use this state

---

### Step 10: Profile Saga (`profile-mf/src/sagas/profileSaga.js`)

**Lines 1-1: Imports**
```javascript
import { call, put, takeLatest } from 'redux-saga/effects';
```
- **call**: For calling async functions
- **put**: For dispatching actions (like `dispatch`)
- **takeLatest**: Listens for actions, cancels previous if new one comes

**Lines 3-16: Mock API**
```javascript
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
```
- Simulates an API call with 1 second delay
- Returns mock user data
- In real app, this would be `fetch()` or `axios.get()`

**Lines 26-33: Fetch Profile Saga**
```javascript
function* fetchProfile() {
  try {
    const profile = yield call(fetchProfileAPI);
    yield put({ type: 'PROFILE_FETCH_SUCCESS', payload: profile });
  } catch (error) {
    yield put({ type: 'PROFILE_FETCH_FAILURE', payload: error.message });
  }
}
```
- **Line 26**: Generator function (notice the `*`)
- **Line 28**: `yield call` calls the API function and waits for result
- **Line 29**: `yield put` dispatches a success action with the data
- **Lines 30-32**: If error, dispatch failure action

**WHY SAGAS?**: Sagas handle side effects (async operations, API calls, timers) outside of components and reducers. They keep components simple.

**Lines 44-47: Root Saga**
```javascript
function* profileSaga() {
  yield takeLatest('PROFILE_FETCH_REQUEST', fetchProfile);
  yield takeLatest('PROFILE_UPDATE_REQUEST', updateProfile);
}
```
- **Line 45**: Listen for `PROFILE_FETCH_REQUEST` actions
- When detected, run `fetchProfile` saga
- `takeLatest` cancels previous if new request comes (prevents race conditions)

---

## PHASE 6: UI RENDERING

### Step 11: Profile View Component (`profile-mf/src/components/ProfileView.js`)

**Lines 1-4: Imports**
```javascript
/** @jsxImportSource @emotion/react */
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { css } from '@emotion/react';
```
- **Line 2**: `useEffect` for side effects, lifecycle
- **Line 3**: `useDispatch` to dispatch actions, `useSelector` to read state

**Lines 6-36: Styles**
```javascript
const containerStyle = css`
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
`;
```
- CSS-in-JS styling (similar to Flutter's styling)

**Lines 38-44: Component Setup**
```javascript
const ProfileView = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.profile || {});

  useEffect(() => {
    dispatch({ type: 'PROFILE_FETCH_REQUEST' });
  }, [dispatch]);
```
- **Line 39**: Get dispatch function
- **Line 40**: Select profile data from Redux state
  - `state.profile` exists because we injected `profileReducer` with key 'profile'
  - Extracts `user`, `loading`, `error` from profile state
- **Lines 42-44**: On component mount, dispatch fetch request
  - This triggers the saga to fetch data

**Lines 46-56: Conditional Rendering**
```javascript
  if (loading && !user) {
    return <div css={containerStyle}>Loading profile...</div>;
  }

  if (error) {
    return <div css={containerStyle}>Error: {error}</div>;
  }

  if (!user) {
    return <div css={containerStyle}>No profile data available</div>;
  }
```
- Show different UI based on state
- Loading state, error state, or no data state

**Lines 58-75: Main UI**
```javascript
  return (
    <div css={containerStyle}>
      <h3>User Profile</h3>
      <div css={profileCardStyle}>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Age:</strong> {user.age}</p>
        <p><strong>Pension Plan:</strong> {user.pensionPlan}</p>
      </div>
      <button
        css={buttonStyle}
        onClick={() => dispatch({ type: 'PROFILE_FETCH_REQUEST' })}
        disabled={loading}
      >
        {loading ? 'Refreshing...' : 'Refresh Profile'}
      </button>
    </div>
  );
};
```
- **Lines 62-65**: Display user data
- **Lines 67-74**: Refresh button
  - **Line 69**: On click, dispatch fetch request again
  - **Line 70**: Disable button while loading

---

## COMPLETE WORKFLOW SUMMARY

### Step-by-Step Flow:

1. **Host Application Starts** (`host/src/index.js`)
   - Exposes React, Redux, etc. to `window` object
   - Creates Redux store with dynamic injection capabilities
   - Renders App component

2. **App Component Renders** (`host/src/App.js`)
   - Displays page structure
   - Renders two `MicroFrontendLoader` components

3. **MicroFrontendLoader Loads Profile MF**
   - Creates `<script>` tag for `http://localhost:3001/remoteEntry.js`
   - Browser downloads and executes the script
   - Script creates `window.ProfileMF = { mount, unmount }`

4. **MicroFrontendLoader Mounts Profile MF**
   - Calls `window.ProfileMF.mount(containerElement, reduxStore)`

5. **Profile MF Mount Function Executes** (`profile-mf/src/mount.js`)
   - Injects `profileReducer` into Redux store as `state.profile`
   - Starts `profileSaga` to handle async operations
   - Creates child div in container
   - Renders `ProfileView` component with Redux Provider

6. **ProfileView Component Renders** (`profile-mf/src/components/ProfileView.js`)
   - Dispatches `PROFILE_FETCH_REQUEST` action on mount

7. **Saga Intercepts Action** (`profile-mf/src/sagas/profileSaga.js`)
   - `profileSaga` sees `PROFILE_FETCH_REQUEST`
   - Runs `fetchProfile` saga
   - Calls API (mock function with 1 second delay)

8. **Saga Dispatches Success**
   - Receives data from API
   - Dispatches `PROFILE_FETCH_SUCCESS` with user data

9. **Reducer Updates State** (`profile-mf/src/reducers/profileReducer.js`)
   - Sees `PROFILE_FETCH_SUCCESS` action
   - Updates `state.profile.user` with data
   - Sets `state.profile.loading = false`

10. **React Re-renders ProfileView**
    - `useSelector` detects state change
    - Component re-renders with new data
    - UI shows user profile information

11. **User Sees Rendered UI**
    - Profile data displayed on screen
    - User can click "Refresh" to fetch again

### Repeat for Simulation MF
The same process happens for the Simulation microfrontend on port 3002.

---

## KEY CONCEPTS FOR FLUTTER DEVELOPERS

### React Concepts vs Flutter Equivalents

1. **Components = Widgets**
   - React components are like Flutter widgets
   - They receive props (like constructor parameters)
   - They render UI based on props and state

2. **JSX = Widget Tree**
   - JSX is HTML-like syntax in JavaScript
   - `<div>Hello</div>` is similar to `Container(child: Text('Hello'))`

3. **Props = Constructor Parameters**
   - `<Component name="John" />` is like `Component(name: "John")`

4. **State = StatefulWidget State**
   - `useState` hook is like `setState` in Flutter
   - `useSelector` reads Redux state (global state like Provider)

5. **Redux = Provider/Riverpod/GetX**
   - Redux Store = Global state management
   - Reducers = State mutation logic
   - Actions = Events that trigger state changes
   - Sagas = Side effects (like async operations)

6. **useEffect = initState + dispose**
   - Runs after render (like initState)
   - Return function runs on unmount (like dispose)

7. **Dispatch = Notification/Events**
   - `dispatch(action)` sends events to Redux
   - Similar to calling methods or firing events

### Microfrontend Architecture Benefits

1. **Independent Development**: Each microfrontend can be developed separately
2. **Independent Deployment**: Update Profile MF without touching Simulation MF
3. **Technology Flexibility**: Different microfrontends can use different versions or libraries (though here they share)
4. **Team Autonomy**: Different teams can own different microfrontends
5. **Lazy Loading**: Load microfrontends only when needed (not implemented here, but possible)

### Important Differences from Monolith

1. **Shared Dependencies**: Host exposes libraries globally to avoid duplication
2. **Dynamic State Injection**: Microfrontends inject their reducers at runtime
3. **Script Loading**: Microfrontends loaded as separate JavaScript files
4. **Mount/Unmount**: Explicit lifecycle for adding/removing microfrontends

---

## DATA FLOW DIAGRAM

```
User clicks "Refresh Profile"
         “
ProfileView dispatches action: { type: 'PROFILE_FETCH_REQUEST' }
         “
Redux Store receives action
         “
          ’ profileReducer updates state (loading: true)
                 “
            React re-renders ProfileView (shows loading)
         
          ’ profileSaga intercepts action
                  “
             Saga calls fetchProfileAPI()
                  “
             Wait 1 second (simulated API call)
                  “
             API returns user data
                  “
             Saga dispatches { type: 'PROFILE_FETCH_SUCCESS', payload: userData }
                  “
             Redux Store receives action
                  “
             profileReducer updates state (loading: false, user: userData)
                  “
             React re-renders ProfileView
                  “
             User sees profile data on screen
```

---

## CRITICAL LINES SUMMARY

### Host Application
- `host/src/expose-dependencies.js:9-14` - Exposes shared libraries globally
- `host/src/store/configureStore.js:29-32` - Enables dynamic reducer injection
- `host/src/loader/MicroFrontendLoader.js:37-38` - Creates script tag to load microfrontend
- `host/src/loader/MicroFrontendLoader.js:47` - Calls microfrontend's mount function

### Microfrontend
- `profile-mf/webpack.config.js:52-60` - Externals config (uses global libraries)
- `profile-mf/src/mount.js:14` - Injects reducer into shared store
- `profile-mf/src/mount.js:19` - Starts saga
- `profile-mf/src/mount.js:26-31` - Renders component
- `profile-mf/src/components/ProfileView.js:40` - Reads state from Redux
- `profile-mf/src/components/ProfileView.js:43` - Dispatches action on mount

---

## COMMON PATTERNS

### 1. Dynamic Injection Pattern
```javascript
// Host provides injection capability
store.injectReducer = (key, reducer) => { ... }

// Microfrontend uses it
store.injectReducer('profile', profileReducer)
```

### 2. Global Library Sharing Pattern
```javascript
// Host exposes
window.React = React

// Microfrontend uses (via externals config)
externals: { react: 'React' }
```

### 3. Mount/Unmount Pattern
```javascript
export default {
  mount: (container, store) => { /* render */ },
  unmount: (container) => { /* cleanup */ }
}
```

### 4. Saga Pattern (Side Effects)
```javascript
function* saga() {
  const data = yield call(apiFunction)
  yield put({ type: 'SUCCESS', payload: data })
}
```

### 5. Redux State Selection Pattern
```javascript
const data = useSelector(state => state.profile)
```

---

## DEBUGGING TIPS

1. **Check Global Exposure**: Open browser console, type `window.React` - should show React object
2. **Check MF Loaded**: Type `window.ProfileMF` - should show `{ mount, unmount }`
3. **Check Redux State**: Install Redux DevTools extension to see state changes
4. **Check Network**: Use browser Network tab to see if `remoteEntry.js` loaded
5. **Check Console**: Look for loading/mounting messages

---

## CONCLUSION

This microfrontend architecture allows multiple independent React applications to run within a single host application, sharing state through Redux. The key innovations are:

1. **Global library sharing** to avoid duplication
2. **Dynamic reducer injection** to share state
3. **Mount/unmount lifecycle** for clean integration
4. **Script-based loading** for runtime integration

Each microfrontend is a complete React application that can be developed, tested, and deployed independently, but integrates seamlessly with the host at runtime.
