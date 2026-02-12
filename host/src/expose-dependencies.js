// Expose shared dependencies globally for microfrontends
import React from 'react';
import ReactDOM from 'react-dom/client';
import * as Redux from 'redux';
import * as ReactRedux from 'react-redux';
import * as ReduxSaga from 'redux-saga';
import * as ReduxSagaEffects from 'redux-saga/effects';

window.React = React;
window.ReactDOM = ReactDOM;
window.Redux = Redux;
window.ReactRedux = ReactRedux;
window.ReduxSaga = ReduxSaga;
window.ReduxSaga.effects = ReduxSagaEffects;

console.log('Shared dependencies exposed globally:', {
  React: !!window.React,
  ReactDOM: !!window.ReactDOM,
  Redux: !!window.Redux,
  ReactRedux: !!window.ReactRedux,
  ReduxSaga: !!window.ReduxSaga,
  'ReduxSaga.effects': !!window.ReduxSaga.effects,
});
