import axios from "axios";
import { CheckLoggedIn } from "../services/LoginService";
import { LOGIN_URL } from "../services/APIService";

jest.mock("axios");

describe("CheckLoggedIn", () => {
  test("should return response on successful login", async () => {
    const mockResponse = { data: { loggedIn: true } };
    axios.post.mockResolvedValue(mockResponse); // Mock axios.post to resolve with mockResponse

    const response = await CheckLoggedIn();
    expect(response).toEqual(mockResponse);
    expect(axios.post).toHaveBeenCalledWith(LOGIN_URL); // Ensure the correct API URL is called
  });

  test("should throw error on failed login", async () => {
    const mockError = new Error("Login failed");

    axios.post.mockRejectedValue(mockError);

    try {
      await CheckLoggedIn();
    } catch (error) {
      expect(error).toEqual(mockError);
    }

    expect(axios.post).toHaveBeenCalledWith(LOGIN_URL); // Ensure the correct API URL is called
  });
});
