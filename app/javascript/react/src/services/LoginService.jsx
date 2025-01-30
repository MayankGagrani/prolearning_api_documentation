import axios from "axios";
import { LOGIN_URL } from "./APIService";

export const CheckLoggedIn = async () => {
    try {
        const response = await axios.post(LOGIN_URL);
        return response;
    }
    catch (error) {
        throw error;
    }
};