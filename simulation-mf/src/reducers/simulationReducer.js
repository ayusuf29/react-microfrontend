const initialState = {
  currentAge: 30,
  retirementAge: 65,
  monthlyContribution: 500,
  expectedReturn: 5,
  simulationResult: null,
  loading: false,
  error: null,
};

const simulationReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SIMULATION_UPDATE_PARAMS':
      return {
        ...state,
        ...action.payload,
      };
    case 'SIMULATION_CALCULATE_REQUEST':
      return {
        ...state,
        loading: true,
        error: null,
      };
    case 'SIMULATION_CALCULATE_SUCCESS':
      return {
        ...state,
        loading: false,
        simulationResult: action.payload,
      };
    case 'SIMULATION_CALCULATE_FAILURE':
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    case 'SIMULATION_RESET':
      return initialState;
    default:
      return state;
  }
};

export default simulationReducer;
