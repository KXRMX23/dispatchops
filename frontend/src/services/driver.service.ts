import api from "./api";

export interface DriverUser {
  id: string;
  name: string;
  email: string;
  role: "DRIVER";
  isActive: boolean;
  isAvailable: boolean;
}

export interface Driver {
  id: string;
  userId: string;
  phone: string;
  licenseNumber: string;
  vehicleType: string | null;
  vehicleNumber: string | null;
  createdAt: string;
  updatedAt: string;
  user: DriverUser;
}

export interface DriversResponse {
  success: boolean;
  count: number;
  drivers: Driver[];
}

export interface DriverResponse {
  success: boolean;
  message?: string;
  driver: Driver;
}

export interface CreateDriverData {
  userId: string;
  phone: string;
  licenseNumber: string;
  vehicleType?: string;
  vehicleNumber?: string;
}

export interface UpdateDriverData {
  phone?: string;
  licenseNumber?: string;
  vehicleType?: string | null;
  vehicleNumber?: string | null;
}

// Get all drivers
export const getAllDrivers = async (): Promise<DriversResponse> => {
  const response = await api.get("/drivers");
  return response.data;
};

// Create driver profile
export const createDriver = async (
  data: CreateDriverData
): Promise<DriverResponse> => {
  const response = await api.post("/drivers", data);
  return response.data;
};

// Update driver profile
export const updateDriver = async (
  id: string,
  data: UpdateDriverData
): Promise<DriverResponse> => {
  const response = await api.patch(`/drivers/${id}`, data);
  return response.data;
};

// Update driver availability
export const updateDriverAvailability = async (
  id: string,
  isAvailable: boolean
) => {
  const response = await api.patch(`/drivers/${id}/availability`, {
    isAvailable,
  });
  return response.data;
};

// Activate or deactivate driver
export const updateDriverActivation = async (
  id: string,
  isActive: boolean
) => {
  const response = await api.patch(`/drivers/${id}/activation`, {
    isActive,
  });
  return response.data;
};

// Delete driver profile
export const deleteDriver = async (id: string) => {
  const response = await api.delete(`/drivers/${id}`);
  return response.data;
};