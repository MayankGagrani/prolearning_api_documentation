import { IS_LOGGED_IN, USER_DETAILS, FIRST_LOGIN } from "../constants";

const initialState = {
    IS_LOGGED_IN: false,
    USER_DETAILS: null,
    FIRST_LOGIN: false,
}

const LoginReducer = (state = initialState, action) => {
    switch (action.type) {
        case IS_LOGGED_IN:
            return {
                ...state,
                IS_LOGGED_IN: action.payload
            }
        case USER_DETAILS:
            return {
                ...state,
                USER_DETAILS: action.payload
            }
        case FIRST_LOGIN:
            return {
                ...state,
                FIRST_LOGIN: action.payload
            }
        default:
            return state
    }
}

export default LoginReducer