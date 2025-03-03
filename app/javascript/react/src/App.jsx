import React, { Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import ThemeSwitcher from "./theme/ThemSwitcher";
import SideBarContent from "./components/common/SideBarContent";
import {
  HOME,
  MY_LIBRARY,
  COURSE_PLAYER,
  SCORM_PLAYER,
  XAPI_CONTENT_PLAYER,
  SEARCH,
} from "./services/Routes";
import { CheckLoggedIn } from "./services/LoginService";
import { logout, setUserDetails, isLoggedIn, setFirstLogin } from "./redux";


// Lazy load components
const Home = React.lazy(() => import("./components/pages/Home"));
const MyLibrary = React.lazy(() => import("./components/pages/MyLibrary"));
const Search = React.lazy(() => import("./components/pages/Search"));
const CoursePlayer = React.lazy(() =>
  import("./components/coursePlayer/CoursePlayer")
);
const PageNotFound = React.lazy(() =>
  import("./components/pages/PageNotFound")
);
const ScormPlayer = React.lazy(() =>
  import("./components/coursePlayer/ScormPlayer")
);
const XapiCourse = React.lazy(() =>
  import("./components/coursePlayer/XapiCourse")
);

const App = () => {
  const loggedIn = useSelector((state) => state.login.IS_LOGGED_IN);
  const firstLogin = useSelector((state) => state.login.FIRST_LOGIN);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const colorTheme = useSelector((state) => state.theme.SELECTED_THEME);

  useEffect(() => {
    const fetchLoginStatus = async () => {
      try {
        const response = await CheckLoggedIn();
        if (response.status === 200) {
          dispatch(setUserDetails(response.data.user));
          dispatch(isLoggedIn(true));

          if (!firstLogin) {
            dispatch(setFirstLogin(true));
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
    };

    fetchLoginStatus();
  }, []);

  useEffect(() => {
    if (colorTheme) {
      // Update the data-theme attribute to change the theme dynamically
      document.documentElement.setAttribute("data-theme", colorTheme);
    }
  }, [colorTheme]);

  const isCoursePage =
    location.pathname.startsWith("/course-content/") ||
    location.pathname.startsWith("/course-sample/") ||
    location.pathname.startsWith("/scorm-content/") ||
    location.pathname.startsWith("/course-reader/") ||
    location.pathname.startsWith("/xapi-content/");

  return (
    <>
      {loggedIn ? (
        !isCoursePage ? (
          <div className="screens-container">
            <SideBarContent />
            <div className="screens-section-container">
              <Suspense fallback={<div>Loading...</div>}>
                <Routes>
                  <Route path={HOME} element={<Home />} />
                  <Route path={MY_LIBRARY} element={<MyLibrary />} />
                  <Route path={SEARCH} element={<Search/>} />
                  <Route path="/" element={<Navigate to={HOME} />} />
                  <Route path="*" element={<PageNotFound />} />
                </Routes>
              </Suspense>
            </div>
          </div>
        ) : (
          <>
            <Suspense fallback={<div>Loading...</div>}>
              <Routes>
                <Route path={COURSE_PLAYER} element={<CoursePlayer />} />
                <Route path={SCORM_PLAYER} element={<ScormPlayer />} />
                <Route path={XAPI_CONTENT_PLAYER} element={<XapiCourse />} />
              </Routes>
            </Suspense>
          </>
        )
      ) : (
        <div className="screens-container">
          <Suspense fallback={<div>Loading...</div>}>
            <Routes></Routes>
          </Suspense>
        </div>
      )}
      <ThemeSwitcher />
    </>
  );
};

export default App;
