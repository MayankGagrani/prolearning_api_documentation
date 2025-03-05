import { combineReducers } from "redux";
import LoginReducer from "./reducers/loginReducer";
import ThemeReducer from "./reducers/themeReducer";
import CourseReducer from "./reducers/courseReducer";
const rootReducer = combineReducers({
    theme: ThemeReducer,
    login: LoginReducer,
    course: CourseReducer,
})


export default rootReducer