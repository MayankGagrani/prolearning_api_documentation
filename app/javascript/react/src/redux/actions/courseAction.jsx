import { COURSE_DETAILS, SELECTED_VBID, UPDATE_COURSE_DETAILS } from "../constants";

export const setCourseDetails = (courseDetails) => ({
    type: COURSE_DETAILS,
    payload: courseDetails,
});

export const setSelectedVBID = (vbid) => ({
    type: SELECTED_VBID,
    payload: vbid,
});

export const updateCourseDetails = (updates) => ({
    type: UPDATE_COURSE_DETAILS,
    payload: updates,
});
