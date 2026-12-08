import api from "./api";

export type DeliveryStatus =
  | "PENDING"
  | "ASSIGNED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";

export interface Delivery {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription?: string | null;
  status: DeliveryStatus;
  assignedDriverId?: string | null;
  createdAt: string;
}

export interface AssignedDeliveriesResponse {
  success: boolean;
  count: number;
  deliveries: Delivery[];
}

export interface DeliveriesResponse {
  success: boolean;
  count: number;
  deliveries: Delivery[];
}

export interface CreateDeliveryInput {
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription?: string;
}

export interface CreateDeliveryResponse {
  success: boolean;
  message: string;
  delivery: Delivery;
}

export type DriverDeliveryStatus =
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED";

export interface UpdateDeliveryStatusResponse {
  success: boolean;
  message: string;
  delivery: Delivery;
}

// Get all deliveries
export const getAllDeliveries =
  async (): Promise<DeliveriesResponse> => {
    const response = await api.get("/deliveries");
    return response.data;
  };

// Create a delivery
export const createDelivery = async (
  data: CreateDeliveryInput
): Promise<CreateDeliveryResponse> => {
  const response = await api.post("/deliveries", data);
  return response.data;
};

// Cancel a delivery
export const cancelDelivery = async (
  deliveryId: string
): Promise<UpdateDeliveryStatusResponse> => {
  const response = await api.patch(
    `/deliveries/${deliveryId}/status`,
    { status: "CANCELLED" }
  );

  return response.data;
};

// Get deliveries assigned to the logged-in driver
export const getMyAssignedDeliveries =
  async (): Promise<AssignedDeliveriesResponse> => {
    const response = await api.get("/deliveries/my-assigned");
    return response.data;
  };

// Update a driver's own delivery status
export const updateMyDeliveryStatus = async (
  deliveryId: string,
  status: DriverDeliveryStatus
): Promise<UpdateDeliveryStatusResponse> => {
  const response = await api.patch(
    `/deliveries/${deliveryId}/my-status`,
    { status }
  );

  return response.data;
};