import axios from "axios";
import { LIBRARY_URL } from "./APIService";

export const GetLibrary = async () => {
    try {
        const response = await axios.request(LIBRARY_URL);
        return response;
    }
    catch (error) {
        throw error;
    }
};
