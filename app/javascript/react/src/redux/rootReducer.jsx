import { combineReducers } from "redux";
import LoginReducer from "./reducers/loginReducer";
import ThemeReducer from "./reducers/themeReducer";
const rootReducer = combineReducers({
    theme: ThemeReducer,
    login: LoginReducer,

})


export default rootReducer