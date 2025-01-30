import { SELECTED_THEME ,SET_COLOR_THEME } from "../constants";

const initialState = {
  SELECTED_THEME: "cheddar",
  COLOR_THEME: null,
};

const ThemeReducer = (state = initialState, action) => {
  switch (action.type) {
    case SELECTED_THEME:
      return {
        ...state,
        SELECTED_THEME: action.payload,
      };
    case SET_COLOR_THEME:
      return {
        ...state,
        COLOR_THEME: action.payload,
      };
    default:
      return state;
  }
};

export default ThemeReducer;
