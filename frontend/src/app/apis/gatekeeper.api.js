import axiosClient from "./axiosClient";

export const getMe = () => axiosClient.get("/auth/me", { skipErrorToast: true });

export const login = ({ username, password, next }) =>
  axiosClient.post("/auth/login", { username, password, next }, { skipErrorToast: true });

export const signup = ({ username, password }) =>
  axiosClient.post("/auth/signup", { username, password }, { skipErrorToast: true });

export const listUsers = () => axiosClient.get("/api/admin/users");

export const approveUser = (userId) => axiosClient.post(`/api/admin/users/${userId}/approve`);

export const disableUser = (userId) => axiosClient.post(`/api/admin/users/${userId}/disable`);

export const setUserRole = ({ userId, role }) =>
  axiosClient.post(`/api/admin/users/${userId}/role`, { role });

export const setUserPermissions = ({ userId, permissions }) =>
  axiosClient.post(`/api/admin/users/${userId}/permissions`, { permissions });

export const resetUserPassword = ({ userId, password }) =>
  axiosClient.post(`/api/admin/users/${userId}/password`, { password }, { skipErrorToast: true });

export const deleteUser = (userId) => axiosClient.delete(`/api/admin/users/${userId}`);
