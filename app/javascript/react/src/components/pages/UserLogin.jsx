import React, { useEffect } from "react";
import { CheckLoggedIn } from "../../services/LoginService";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {isLoggedIn,logout,setUserDetails} from '../../redux';

const UserLogin = (props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
 
    const fetchLoginStatus = async () => {
      try {
        const response = await CheckLoggedIn();
        if (response.status === 200) {
          props.setLoggedIn(true);
          dispatch(setUserDetails(response.data.user));
          dispatch(isLoggedIn(true));
          navigate("/home");
        }
      }
         catch (error) {
        if (error.response && (error.response.status === 401)) {
          localStorage.clear();
          dispatch(logout());
          window.location.href = `https://login-dev.vitalsource.com/?context=prolearninghub&redirect_uri=${window.location.origin}/home?&brand=prolearninghub-dev.vitalsource.com&method=universal&auth_host=prolearninghub-dev.vitalsource.com&auth_protocol=https`;
        } else {
          console.error("Error while fetching login status:", error);
        }
      }
    };

    fetchLoginStatus();
  }, [props, navigate]);

  return <div></div>;
};

export default UserLogin;