import React, { Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import ThemeSwitcher from "./theme/ThemSwitcher";
import SideBarContent from "./components/common/SideBarContent";
import { LOGIN, HOME, MY_LIBRARY } from "./services/Routes";
import { CheckLoggedIn } from "./services/LoginService";
import { logout, setUserDetails } from "./redux";

// Lazy load components
const UserLogin = React.lazy(() => import("./components/pages/UserLogin"));
const Home = React.lazy(() => import("./components/pages/Home"));
const MyLibrary = React.lazy(() => import("./components/pages/MyLibrary"));

const App = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const isLoggedIn = useSelector((state) => state.login.IS_LOGGED_IN);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    setLoggedIn(isLoggedIn);
    const fetchLoginStatus = async () => {
      try {
        const response = await CheckLoggedIn();
        if (response.status === 200) {
          dispatch(setUserDetails(response.data.user));
          if (!isLoggedIn && location.pathname !== LOGIN) {
            navigate(LOGIN);
          } else if (isLoggedIn && location.pathname === LOGIN) {
            navigate(HOME);
          }
        }
      } catch (error) {
        if (error.response && error.response.status === 401) {
          localStorage.clear();
          dispatch(logout());
          window.location.href = `https://login-dev.vitalsource.com/?context=prolearninghub&redirect_uri=${window.location.origin}/home?&brand=prolearninghub-dev.vitalsource.com&method=universal&auth_host=prolearninghub-dev.vitalsource.com&auth_protocol=https`;
        } else {
          console.error("Error while fetching login status:", error);
        }
      }
      document.documentElement.style.setProperty("--my-color", window.myColor);
    };
    fetchLoginStatus();
  }, [isLoggedIn]);

  return (
    <>
      {loggedIn ? (
        <div>
          <SideBarContent />
          <div className="screens-section-container">
            <Suspense fallback={<div>Loading...</div>}>
              <Routes>
                <Route path={HOME} element={<Home />} />
                <Route path={MY_LIBRARY} element={<MyLibrary />} />
                <Route path="/" element={<Navigate to={HOME} />} />
              </Routes>
            </Suspense>
          </div>
        </div>
      ) : (
        <Routes>
          <Route
            path={LOGIN}
            element={<UserLogin setLoggedIn={setLoggedIn} />}
          />
        </Routes>
      )}
      <ThemeSwitcher />
    </>
  );
};

export default App;
