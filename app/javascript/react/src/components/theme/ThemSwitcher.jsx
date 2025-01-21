import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectTheme, setTheme, toggleTheme } from "../redux/themeSlice";


const ThemeSwitcher = () => { 
    const dispatch = useDispatch();
     const theme = useSelector(selectTheme);

     const handleThemeChange = () => {
        dispatch(toggleTheme());
     }

     return (
<div className="screens-section-container">
 
    <button onClick={handleThemeChange}>Toggle Theme</button>
    <br />

</div>

      );
};

export default ThemeSwitcher;