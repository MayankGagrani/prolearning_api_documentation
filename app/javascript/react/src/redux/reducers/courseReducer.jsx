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
                    SECTION_OFFSET: {
                        ...state.COURSE_DETAILS.SECTION_OFFSET,
                        ...(action.payload.SECTION_OFFSET || {}) 
                    },
                    SECTION_SCROLL_POSITION: {
                        ...state.COURSE_DETAILS.SECTION_SCROLL_POSITION,
                        ...(action.payload.SECTION_SCROLL_POSITION || {})
                    },
                    SECTION_COMPLETED_TIME: {
                        ...state.COURSE_DETAILS.SECTION_COMPLETED_TIME,
                        ...(action.payload.SECTION_COMPLETED_TIME || {})
                    },
                    ...action.payload
                }
            }
        default:
            return state
    }
}

export default CourseReducer;