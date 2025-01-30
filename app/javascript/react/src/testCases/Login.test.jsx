import React from "react";
import { render, screen, waitFor } from '@testing-library/react'
import * as LoginService from '../services/LoginService'
import { MemoryRouter, useNavigate } from "react-router-dom";
import UserLogin from '../components/pages/UserLogin'
import { Provider } from "react-redux";
import configureStore from "redux-mock-store";


const mockStore = configureStore([]);
const initialState = {
    course: {
        VBID: null,
        TOC: null,
        OID: null,
        SECTION_ID: null,
    },
    login: {
        IS_LOGGED_IN: true,
    },
};
const store = mockStore({ initialState });

// Mocking the `CheckLoggedIn` function and `useNavigate` hook
jest.mock("../services/LoginService");
jest.mock("react-router-dom", () => ({
    ...jest.requireActual("react-router-dom"),
    useNavigate: jest.fn(),
}));

describe('User Login', () => {
    it("should redirect to /home when user is logged in", async () => {
        // Mocking the API response for a successful login
        LoginService.CheckLoggedIn.mockResolvedValue({
            status: 200,
            data: {
                user: { id: 1, name: "Test User" }, // Mock user details
            },
        });

        // Create a mock navigate function
        const mockNavigate = jest.fn();
        useNavigate.mockImplementation(() => mockNavigate); // Mocking useNavigate

        // Mocking the setLoggedIn function
        const mockSetLoggedIn = jest.fn();

        // Render the component inside a MemoryRouter for navigation context
        render(
            <Provider store={store}>
                <MemoryRouter>
                    <UserLogin setLoggedIn={mockSetLoggedIn} />
                </MemoryRouter>
            </Provider>
        );

        // Wait for the side effect (i.e., the navigate call)
        await waitFor(() => {
            expect(mockSetLoggedIn).toHaveBeenCalledWith(true);
            expect(mockNavigate).toHaveBeenCalledWith("/home");
        });
    });

});