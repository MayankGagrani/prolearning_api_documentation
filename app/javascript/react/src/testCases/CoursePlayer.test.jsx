import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { BrowserRouter as Router } from "react-router-dom";
import CoursePlayer from "../components/coursePlayer/CoursePlayer";
import { Logout } from "../services/CommonServices";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const mockReducer = (state = { course: { COURSE_DETAILS: { TITLE: "Test Course" } } }, action) => state;
const mockStore = createStore(mockReducer);

jest.mock("axios");

jest.mock("../services/CommonServices", () => ({
    Logout: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
    useParams: () => ({ vbid: "12345" }),
}));

const mockNavigate = jest.fn();
useNavigate.mockReturnValue(mockNavigate);

describe.skip("CoursePlayer Component", () => {

    it("calls Logout if API returns 401", async () => {
        axios.request.mockRejectedValue({ response: { status: 401 } });

        render(
            <Provider store={mockStore}>
                <Router>
                    <CoursePlayer />
                </Router>
            </Provider>
        );

        await waitFor(() => {
            expect(Logout).toHaveBeenCalled();
        });
    });
});
