import api from "./api";

export type DispatchStatus =
  | "ASSIGNED"
  | "PICKED_UP"
  | "IN_TRANSIT";

export interface PendingDelivery {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription: string | null;
  status: "PENDING";
  createdAt: string;
}

export interface ActiveDispatch {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription: string | null;
  status: DispatchStatus;
  assignedDriverId: string;
  createdAt: string;
  updatedAt: string;
  assignedDriver: {
    id: string;
    name: string;
    email: string;
    isAvailable: boolean;
    driverProfile: {
      phone: string;
      vehicleType: string | null;
      vehicleNumber: string | null;
    } | null;
  };
}

export interface PendingDeliveriesResponse {
  success: boolean;
  count: number;
  deliveries: PendingDelivery[];
}

export interface ActiveDispatchesResponse {
  success: boolean;
  count: number;
  deliveries: ActiveDispatch[];
}

export type DispatchResponse = {
  success: boolean;
  message: string;
  delivery: Omit<ActiveDispatch, "assignedDriver"> & {
    assignedDriver: {
      id: string;
      name: string;
      email: string;
      role: "DRIVER";
    };
  };
};

// Fetch pending deliveries
export const getPendingDeliveries = async (): Promise<PendingDeliveriesResponse> => {
  const response = await api.get("/deliveries");

  const pendingDeliveries = response.data.deliveries.filter(
    (delivery: PendingDelivery) => delivery.status === "PENDING"
  );

  return {
    success: response.data.success,
    count: pendingDeliveries.length,
    deliveries: pendingDeliveries,
  };
};

// Fetch active dispatches
export const getActiveDispatches = async (): Promise<ActiveDispatchesResponse> => {
  const response = await api.get("/dispatch/active");
  return response.data;
};

// Assign delivery to a driver
export const assignDelivery = async (
  deliveryId: string,
  driverUserId: string
): Promise<DispatchResponse> => {
  const response = await api.post("/dispatch/assign", {
    deliveryId,
    driverUserId,
  });

  return response.data;
};

// Reassign delivery to another driver
export const reassignDelivery = async (
  deliveryId: string,
  newDriverUserId: string
): Promise<DispatchResponse> => {
  const response = await api.patch("/dispatch/reassign", {
    deliveryId,
    newDriverUserId,
  });

  return response.data;
};