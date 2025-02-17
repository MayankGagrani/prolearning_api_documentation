import { COURSE_DETAILS, SELECTED_VBID, UPDATE_COURSE_DETAILS } from "../constants";

const initialState = {
    VBID: null,
    COURSE_DETAILS: {},
}

const CourseReducer = (state = initialState, action) => {
    switch (action.type) {
        case COURSE_DETAILS:
            return {
                ...state,
                COURSE_DETAILS: action.payload
            }
        case SELECTED_VBID:
            return {
                ...state,
                VBID: action.payload
            }
        case UPDATE_COURSE_DETAILS:
            return {
                ...state,
                COURSE_DETAILS: {
                    ...state.COURSE_DETAILS,
                    ...action.payload
                }
            }
        default:
            return state
    }
}

export default CourseReducer;