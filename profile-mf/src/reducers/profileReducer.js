const initialState = {
  user: null,
  loading: false,
  error: null,
};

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
    case 'PROFILE_UPDATE_REQUEST':
      return {
        ...state,
        loading: true,
      };
    case 'PROFILE_UPDATE_SUCCESS':
      return {
        ...state,
        loading: false,
        user: { ...state.user, ...action.payload },
      };
    case 'PROFILE_UPDATE_FAILURE':
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    default:
      return state;
  }
};

export default profileReducer;
