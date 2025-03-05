import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { BrowserRouter as Router } from "react-router-dom";
import MyLibrary from "../components/pages/MyLibrary";
import { GetLibrary } from "../services/LibraryService";
import { Logout } from "../services/CommonServices";

const mockStore = createStore((state) => state, {
  course: {
    VBID: null,
    TOC: null,
    OID: null,
    SECTION_ID: null,
  },
  login: {
    IS_LOGGED_IN: true,
  },
});

// Mock API response
jest.mock("../services/LibraryService", () => ({
  GetLibrary: jest.fn(),
}));

jest.mock("../services/CommonServices", () => ({
  Logout: jest.fn(),
}));

const mockDispatch = jest.fn();
jest.mock("react-redux", () => ({
  ...jest.requireActual("react-redux"),
  useDispatch: () => mockDispatch,  // Ensure it always returns the same mock function
}));


jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));


describe("MyLibrary Component", () => {
  it("renders 'My Library' heading", () => {
    render(
      <Provider store={mockStore}>
        <Router>
          <MyLibrary />
        </Router>
      </Provider>
    );

    expect(screen.getByText(/My Library/i)).toBeInTheDocument();
  });

  it("renders books when API call is successful", async () => {
    const mockBooks = [
      {
        id: 1,
        title: "React for Beginners",
        description: "Learn React step by step",
        progress_percentage: 50,
        vbid: "12345",
        module_complete: 3,
      },
      {
        id: 2,
        title: "Advanced Redux",
        description: "Master state management",
        progress_percentage: 100,
        vbid: "67890",
        module_complete: 5,
      },
    ];

    GetLibrary.mockResolvedValueOnce({ status: 200, data: mockBooks });

    render(
      <Provider store={mockStore}>
        <Router>
          <MyLibrary />
        </Router>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText("React for Beginners")).toBeInTheDocument();
      expect(screen.getByText("Advanced Redux")).toBeInTheDocument();
    });

    expect(screen.getByText("Progress : 50%")).toBeInTheDocument();
    expect(screen.getByText("Progress : 100%")).toBeInTheDocument();
  });

  it("calls OnCourseClick when a book is clicked", async () => {
    const mockBooks = [
      {
        id: 1,
        title: "React for Beginners",
        description: "Learn React step by step",
        progress_percentage: 50,
        vbid: "12345",
        module_complete: 3,
      },
    ];

    GetLibrary.mockResolvedValueOnce({ status: 200, data: mockBooks });

    render(
      <Provider store={mockStore}>
        <Router>
          <MyLibrary />
        </Router>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText("React for Beginners")).toBeInTheDocument();
    });

    const bookCard = screen.getByText("React for Beginners").closest("a");
    fireEvent.click(bookCard);
    expect(mockDispatch).toHaveBeenCalled();
  });

  it("logs out user if API returns 401", async () => {
    GetLibrary.mockRejectedValue({ response: { status: 401 } });

    render(
      <Provider store={mockStore}>
        <Router>
          <MyLibrary />
        </Router>
      </Provider>
    );

    await waitFor(() => {
      expect(Logout).toHaveBeenCalled();
    });
  });
});
