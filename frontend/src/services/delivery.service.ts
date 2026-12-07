import api from "./api";

export interface Delivery {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription?: string | null;
  status:
    | "PENDING"
    | "ASSIGNED"
    | "PICKED_UP"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "CANCELLED";
  createdAt: string;
}

export interface AssignedDeliveriesResponse {
  success: boolean;
  count: number;
  deliveries: Delivery[];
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

export const getMyAssignedDeliveries =
  async (): Promise<AssignedDeliveriesResponse> => {
    const response = await api.get("/deliveries/my-assigned");
    return response.data;
  };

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