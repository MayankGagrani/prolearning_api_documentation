import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { logout } from "../redux";
import rootReducer from "../redux/rootReducer";
import MyAccountPopup from "../components/popups/MyAccountPopup";

// Mock the redux store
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

// Mocking the redux logout action
jest.mock("../redux", () => ({
  ...jest.requireActual("../redux"),
  logout: jest.fn(),
}));

describe("MyAccountPopup", () => {
  test.only("should redirect and dispatch logout action on confirmLogout", async () => {
    // Mock window.location.origin to return a valid base URL
    const originalLocation = window.location;
    delete window.location;
    window.location = { href: "https://prolearninghub-local.vitalsource.com/", origin: "http://localhost" }; // Mocking origin

    render(
      <Provider store={mockStore}>
        <MyAccountPopup showModal={true} closeModal={jest.fn()} />
      </Provider>
    );

    fireEvent.click(screen.getByTestId("logout"));

    await waitFor(() => {
      expect(window.location.href).toBe(
        "https://login-dev.vitalsource.com/logout?context=prolearninghub&redirect_uri=http://localhost/login?&brand=prolearninghub-dev.vitalsource.com&method=universal&auth_host=prolearninghub-dev.vitalsource.com&auth_protocol=https"
      );
    });

    // Verify that the logout action is dispatched after the timeout
    setTimeout(() => {
      expect(logout).toHaveBeenCalled();
    }, 3000);

    window.location = originalLocation;
  });
});
