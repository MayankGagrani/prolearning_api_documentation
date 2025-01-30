import { IS_LOGGED_IN, USER_DETAILS } from "../constants";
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