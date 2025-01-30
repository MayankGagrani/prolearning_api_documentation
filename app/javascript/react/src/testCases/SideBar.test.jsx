import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter as Router } from "react-router-dom";
import SideBarContent from "../components/common/SideBarContent";
import { Provider } from "react-redux";
import { createStore } from "redux";

// Mock Redux store and initial statea
const mockStore = createStore((state) => state, {
  theme: {
    COLOR_THEME: {
      default: "#ff5733",
      lightest: "#ffbd8b",
      dark: "#c70039",
      lighter: "#ffc300",
    },
  },
  login: {
    USER_DETAILS: {
      email: "xyz@gmail.com",
      first_name: "xyz",
      last_name: "abc",
    },
  },
});

describe("SideBarContent", () => {
  it("renders sidebar link and button", () => {
    render(
      <Provider store={mockStore}>
        <Router>
          <SideBarContent />
        </Router>
      </Provider>
    );

    // Check if the sidebar links and buttons are rendered correctly
    expect(screen.getByText(/Home/i)).toBeInTheDocument();
    expect(screen.getByText(/Search/i)).toBeInTheDocument();
    expect(screen.getByText(/My Library/i)).toBeInTheDocument();
    expect(screen.getByText(/My Account/i)).toBeInTheDocument();
    expect(screen.getByText(/Help/i)).toBeInTheDocument();
    expect(screen.getByText(/Feedback/i)).toBeInTheDocument();
  });

  it("opens MyAccountPopup modal when 'My Account' button is clicked", () => {
    render(
      <Provider store={mockStore}>
        <Router>
          <SideBarContent />
        </Router>
      </Provider>
    );

    const myAccountButton = screen.getByText(/My Account/i);
    fireEvent.click(myAccountButton);

    expect(screen.getByTestId("MyAccount")).toBeInTheDocument(); 
  });
});
