import React from "react";
import { selectTheme } from "./redux/themeSlice";
import ThemeSwitcher from "./theme/ThemSwitcher";
import { useSelector } from "react-redux";
import Sidebar from "./common/sideBar";
import chameleonjs, { colors } from "chameleonjs";




const App = () => {
    const theme = useSelector(selectTheme);
    console.log(theme)
    chameleonjs
  .loadBrand("bookshelf.vitalsource.com", "fraction", "prod", 2500, {})
  .then((brand) => {
    console.log(brand.Theme.base);
  })
  .catch((error) => {
    // Uh oh, something went wrong
  });

  return (
    <>
      <div  className={`app ${theme}`}>
         <Sidebar />
        <ThemeSwitcher />
      </div>
    </>
  );
};

export default App;
