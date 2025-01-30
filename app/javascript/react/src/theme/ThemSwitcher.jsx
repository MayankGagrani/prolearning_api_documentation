import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import chameleonjs from "chameleonjs";
import { setTheme, setColorTheme } from "../redux";
import ThemeList from "./theme.json";

const ThemeSwitcher = () => {
  const dispatch = useDispatch();

  const theme = useSelector((state) => state.theme.SELECTED_THEME);
  const storedColorTheme = useSelector((state) => state.theme.COLOR_THEME);

  useEffect(() => {
    chameleonjs
      .loadBrand("hogwarts-dev.vitalsource.com", "fraction", "prod", 2500, {})
      .then((brand) => {
        // dispatch(setTheme(brand.theme || "ocean"));
        dispatch(setTheme("ocean"));
        if (theme) {
          const matchedTheme = Object.entries(ThemeList.themeList).find(
            ([key]) => key === theme
          );
          if (matchedTheme) {
            const newColorTheme = matchedTheme[1];
            dispatch(setColorTheme(newColorTheme));
          }
        }
      })
      .catch((error) => {
        console.error("Failed to load Chameleon theme:", error);
      });
  }, [dispatch, theme]);

  return <div></div>;
};

export default ThemeSwitcher;
