/** @jsxImportSource @emotion/react */
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { css } from '@emotion/react';

const containerStyle = css`
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
`;

const formStyle = css`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const inputGroupStyle = css`
  display: flex;
  flex-direction: column;
`;

const labelStyle = css`
  margin-bottom: 5px;
  font-weight: bold;
`;

const inputStyle = css`
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
`;

const buttonStyle = css`
  background-color: #28a745;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  grid-column: 1 / -1;

  &:hover {
    background-color: #218838;
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

const resultStyle = css`
  padding: 20px;
  background-color: #e7f3ff;
  border-radius: 4px;
  margin-top: 20px;
`;

const resultItemStyle = css`
  margin: 10px 0;
  font-size: 16px;
`;

const SimulationView = () => {
  const dispatch = useDispatch();
  const {
    currentAge,
    retirementAge,
    monthlyContribution,
    expectedReturn,
    simulationResult,
    loading,
    error
  } = useSelector((state) => state.simulation || {});

  const [localParams, setLocalParams] = useState({
    currentAge: currentAge || 30,
    retirementAge: retirementAge || 65,
    monthlyContribution: monthlyContribution || 500,
    expectedReturn: expectedReturn || 5,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLocalParams({
      ...localParams,
      [name]: parseFloat(value) || 0,
    });
  };

  const handleCalculate = () => {
    dispatch({ type: 'SIMULATION_UPDATE_PARAMS', payload: localParams });
    dispatch({ type: 'SIMULATION_CALCULATE_REQUEST' });
  };

  return (
    <div css={containerStyle}>
      <h3>Pension Simulation Calculator</h3>

      <div css={formStyle}>
        <div css={inputGroupStyle}>
          <label css={labelStyle}>Current Age</label>
          <input
            css={inputStyle}
            type="number"
            name="currentAge"
            value={localParams.currentAge}
            onChange={handleInputChange}
            min="18"
            max="100"
          />
        </div>

        <div css={inputGroupStyle}>
          <label css={labelStyle}>Retirement Age</label>
          <input
            css={inputStyle}
            type="number"
            name="retirementAge"
            value={localParams.retirementAge}
            onChange={handleInputChange}
            min="50"
            max="100"
          />
        </div>

        <div css={inputGroupStyle}>
          <label css={labelStyle}>Monthly Contribution ($)</label>
          <input
            css={inputStyle}
            type="number"
            name="monthlyContribution"
            value={localParams.monthlyContribution}
            onChange={handleInputChange}
            min="0"
            step="50"
          />
        </div>

        <div css={inputGroupStyle}>
          <label css={labelStyle}>Expected Return (%)</label>
          <input
            css={inputStyle}
            type="number"
            name="expectedReturn"
            value={localParams.expectedReturn}
            onChange={handleInputChange}
            min="0"
            max="20"
            step="0.5"
          />
        </div>

        <button css={buttonStyle} onClick={handleCalculate} disabled={loading}>
          {loading ? 'Calculating...' : 'Calculate Pension'}
        </button>
      </div>

      {error && <div style={{ color: 'red' }}>Error: {error}</div>}

      {simulationResult && (
        <div css={resultStyle}>
          <h4>Simulation Results</h4>
          <div css={resultItemStyle}>
            <strong>Years to Retirement:</strong> {simulationResult.years} years
          </div>
          <div css={resultItemStyle}>
            <strong>Total Contributions:</strong> ${simulationResult.totalContributions.toLocaleString()}
          </div>
          <div css={resultItemStyle}>
            <strong>Projected Value:</strong> ${simulationResult.projectedValue.toLocaleString()}
          </div>
          <div css={resultItemStyle}>
            <strong>Estimated Monthly Pension:</strong> ${simulationResult.monthlyPension.toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationView;
