import { SELECTED_THEME ,SET_COLOR_THEME } from "../constants";

export const setTheme = (selectedTheme) => { 
    return {
        type: SELECTED_THEME,
        payload: selectedTheme
    }
}
export const setColorTheme = (colorTheme) => {
  return {
    type: SET_COLOR_THEME,
    payload: colorTheme,
  };
}