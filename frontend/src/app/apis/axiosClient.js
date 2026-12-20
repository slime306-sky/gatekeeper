import axios from "axios";
import { toast } from "react-toastify";

const axiosClient = axios.create({
  baseURL: "",
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

const extractMessage = (error) => {
  const detail = error.response?.data?.detail;
  if (Array.isArray(detail)) return detail.map((d) => d?.msg).filter(Boolean).join(", ");
  if (typeof detail === "string") return detail;
  return error.response?.data?.message || error.message || "An unexpected error occurred";
};

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const config = error.config ?? {};
    const status = error.response?.status;
    const message = extractMessage(error);
    if (!config.skipErrorToast) {
      toast.error(message, { toastId: `${status}-${message}` });
    }
    return Promise.reject({ status, message, data: error.response?.data });
  },
);

export default axiosClient;
