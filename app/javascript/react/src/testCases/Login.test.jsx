import React from "react";
import { render, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { createStore } from "redux";
import { MemoryRouter, useNavigate } from "react-router-dom";
import UserLogin from "../components/pages/UserLogin";
import * as LoginService from "../services/LoginService";
import { logout } from "../redux";

jest.mock("../services/LoginService");
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

jest.mock("../redux", () => ({
  ...jest.requireActual("../redux"),
  logout: jest.fn(() => ({ type: "LOGOUT" })),
}));

describe("UserLogin Component", () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should redirect to /home when user is logged in", async () => {
    LoginService.CheckLoggedIn.mockResolvedValue({
      status: 200,
      data: {
        user: { id: 1, name: "Test User" },
      },
    });

    const mockNavigate = jest.fn();
    useNavigate.mockImplementation(() => mockNavigate);
    const mockSetLoggedIn = jest.fn();

    render(
      <Provider store={mockStore}>
        <MemoryRouter>
          <UserLogin setLoggedIn={mockSetLoggedIn} />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(mockSetLoggedIn).toHaveBeenCalledWith(true);
      expect(mockNavigate).toHaveBeenCalledWith("/home");
    });
  });

  it("should handle 401 error and redirect to login page", async () => {
    LoginService.CheckLoggedIn.mockRejectedValue({ response: { status: 401 } });

    delete window.location;
    window.location = { href: "" };

    render(
      <Provider store={mockStore}>
        <MemoryRouter>
          <UserLogin setLoggedIn={jest.fn()} />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(logout).toHaveBeenCalled();
      expect(window.location.href).toContain("https://login-dev.vitalsource.com/");
    });
  });

  it("should log an error if a non-401 error occurs", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    LoginService.CheckLoggedIn.mockRejectedValue(new Error("Network Error"));

    render(
      <Provider store={mockStore}>
        <MemoryRouter>
          <UserLogin setLoggedIn={jest.fn()} />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Error while fetching login status:",
        expect.any(Error)
      );
    });

    consoleErrorSpy.mockRestore();
  });
});