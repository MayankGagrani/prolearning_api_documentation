import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { BrowserRouter as Router } from "react-router-dom";
import CourseToc from "../components/coursePlayer/CourseToc";
import { updateCourseDetails } from "../redux";


const mockStore = createStore((state) => state, {
    course: {
        COURSE_DETAILS: {
            TOC: [
                { id: 1, name: "Introduction", type: "html", content: "intro.html" },
                { id: 2, name: "Chapter 1", type: "video", content: "chapter1.mp4" },
            ],
            SECTIONS: [{ id: 1, toc_id: 1 }, { id: 2, toc_id: 2 }],
            OID: "OID_0001",
            CID: "CID_001",
            CURRENT_FILE_PATH: "intro.html",
            CURRENT_SECTION_ID: 1,
            CURRENT_TYPE: "html",
        },
    },
});


const mockDispatch = jest.fn();
jest.mock("react-redux", () => ({
    ...jest.requireActual("react-redux"),
    useDispatch: () => mockDispatch,
}));

jest.mock("../redux", () => ({
    updateCourseDetails: jest.fn(),
}));


const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: () => mockNavigate,
    useParams: () => ({ vbid: "12345" }),
}));



describe.skip("CourseToc Component", () => {
    const mockLoadContent = jest.fn();

    it("renders table of contents", () => {
        render(
            <Provider store={mockStore}>
                <Router>
                    <CourseToc loadContent={mockLoadContent} />
                </Router>
            </Provider>
        );

        expect(screen.getByText("Introduction")).toBeInTheDocument();
        expect(screen.getByText("Chapter 1")).toBeInTheDocument();
    });

    it("calls loadContent on mount",async() => {
        render(
            <Provider store={mockStore}>
                <Router>
                    <CourseToc loadContent={mockLoadContent} />
                </Router>
            </Provider>
        );

        await waitFor(() => {
            expect(mockLoadContent).toHaveBeenCalledWith(1, "CID_001", "OID_0001", "intro.html", "html");
        });
    });

});
