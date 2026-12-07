import api from "./api";

export type UserRole = "ADMIN" | "DISPATCHER" | "DRIVER";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface UsersResponse {
  success: boolean;
  message: string;
  count: number;
  users: AdminUser[];
}

export interface UpdateUserRoleResponse {
  success: boolean;
  message: string;
  user: AdminUser;
}

export const getAllUsers = async (): Promise<UsersResponse> => {
  const response = await api.get("/users");
  return response.data;
};

export const updateUserRole = async (
  userId: string,
  role: UserRole
): Promise<UpdateUserRoleResponse> => {
  const response = await api.patch(`/users/${userId}/role`, {
    role,
  });

  return response.data;
};