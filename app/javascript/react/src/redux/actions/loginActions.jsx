import { IS_LOGGED_IN, USER_DETAILS, FIRST_LOGIN } from "../constants";
import { persistor } from "../store";

export const isLoggedIn = (isLoggedIn) => { 
    return {
        type: IS_LOGGED_IN,
        payload: isLoggedIn
    }
}

export const logout = () => {
    return (dispatch) => {
        dispatch(isLoggedIn(false));
        persistor.purge();
    }
}

export const setUserDetails  = (userDetails) => ({
    type: USER_DETAILS,
    payload: userDetails,
});

export const setFirstLogin = (status) => ({
    type: FIRST_LOGIN,
    payload: status,
  });