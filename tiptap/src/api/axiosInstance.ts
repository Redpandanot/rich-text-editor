import axios from "axios";

const apiBaseUrl = "http://localhost:5174";

export const axiosInstance = axios.create({
  baseURL: apiBaseUrl,
});
