import axios from "axios";
import Cookies from "js-cookie";

const Api = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL,
  // ApiKey: import.meta.env.API_KEY
});
Api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token")
    if(token){
        config.headers["x-access-token"] = token
    }
    return config;
  },
  (error) => Promise.reject(error)
);

Api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => Promise.reject(error)
);

export default Api;
