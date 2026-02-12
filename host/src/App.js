/** @jsxImportSource @emotion/react */
import React from 'react';
import { css } from '@emotion/react';
import MicroFrontendLoader from './loader/MicroFrontendLoader';

const appStyle = css`
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const headerStyle = css`
  background-color: #282c34;
  color: white;
  padding: 20px;
  text-align: center;
  border-radius: 8px;
  margin-bottom: 20px;
`;

const sectionStyle = css`
  margin: 20px 0;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #f9f9f9;
`;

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

export default App;
