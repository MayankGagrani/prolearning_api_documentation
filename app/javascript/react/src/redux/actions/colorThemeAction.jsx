import { SET_COLOR_THEME , SET_COLOR_THEME} from "../constants";

export const setColorTheme = (colorTheme) => {
  return {
    type: SET_COLOR_THEME,
    payload: colorTheme,
  };
}