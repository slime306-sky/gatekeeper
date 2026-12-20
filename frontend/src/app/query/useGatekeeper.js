import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  approveUser,
  deleteUser,
  disableUser,
  getMe,
  listUsers,
  login,
  resetUserPassword,
  setUserPermissions,
  setUserRole,
  signup,
} from "../apis";

export const gatekeeperKeys = {
  me: ["gatekeeper", "me"],
  users: ["gatekeeper", "users"],
};

export const useMe = () =>
  useQuery({
    queryKey: gatekeeperKeys.me,
    queryFn: getMe,
  });

export const useLogin = () => useMutation({ mutationFn: login });

export const useSignup = () => useMutation({ mutationFn: signup });

export const useUsers = () =>
  useQuery({
    queryKey: gatekeeperKeys.users,
    queryFn: listUsers,
  });

export const useApproveUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: approveUser,
    onSuccess: () => {
      toast.success("User approved");
      qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
    },
  });
};

export const useDisableUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: disableUser,
    onSuccess: () => {
      toast.success("User disabled");
      qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
    },
  });
};

export const useSetUserRole = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setUserRole,
    onSuccess: () => {
      toast.success("User role updated");
      qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
    },
  });
};

export const useSetUserPermissions = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setUserPermissions,
    onSuccess: () => {
      toast.success("Permissions saved");
      qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
    },
  });
};

export const useResetUserPassword = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: resetUserPassword,
    onSuccess: () => {
      toast.success("Password updated");
      qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
    },
  });
};

export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success("User deleted");
      qc.invalidateQueries({ queryKey: gatekeeperKeys.users });
    },
  });
};
