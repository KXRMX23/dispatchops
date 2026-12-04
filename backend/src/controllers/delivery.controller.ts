import { Response } from "express";
import type { AuthRequest} from "../middleware/auth.middleware.js";
import { prisma } from "../lib/prisma.js";

export const createDelivery = async (
req: AuthRequest,
res: Response
) => {
try {
const {
recipientName,
recipientPhone,
pickupAddress,
deliveryAddress,
packageDescription,
} = req.body;

// Validate required fields
if (
!recipientName ||
!recipientPhone ||
!pickupAddress ||
!deliveryAddress
) {
return res.status(400).json({
success: false,
message: "Please provide all required delivery details",
});
}

// Create unique tracking number
const trackingNumber = `DOPS-${Date.now()}`;

const delivery = await prisma.delivery.create({
data: {
trackingNumber,
recipientName,
recipientPhone,
pickupAddress,
deliveryAddress,
packageDescription,
createdById: req.user!.userId,
},
});


return res.status(201).json({
success: true,
message: "Delivery created successfully",
delivery,
});
} catch (error) {
console.error("Create delivery error:", error);

return res.status(500).json({
success: false,
message: "Failed to create delivery",
error: error instanceof Error ? error.message : String(error),
});
}
};

export const getAllDeliveries = async (
req: AuthRequest,
res: Response
) => {
try {
const deliveries = await prisma.delivery.findMany({
orderBy: {
createdAt: "desc",
},
});

return res.status(200).json({
success: true,
count: deliveries.length,
deliveries,
});
} catch (error) {
console.error("Get deliveries error:", error);

return res.status(500).json({
success: false,
message: "Failed to retrieve deliveries",
});
}
};


const allowedDeliveryStatuses = [
"PENDING",
"ASSIGNED",
"PICKED_UP",
"IN_TRANSIT",
"DELIVERED",
"CANCELLED",
] as const;

type DeliveryStatusValue =
(typeof allowedDeliveryStatuses)[number];

export const updateDeliveryStatus = async (
req: AuthRequest,
res: Response
) => {
try {
const id = req.params.id;
const { status } = req.body;

if (typeof id !== "string" || !id.trim()) {
  return res.status(400).json({
    success: false,
    message: "Invalid delivery ID",
   });
}

// Validate delivery status
if (
typeof status !== "string" ||
!allowedDeliveryStatuses.includes(
status as DeliveryStatusValue
)
) {
return res.status(400).json({
success: false,
message: "Invalid delivery status",
});
}

// Update delivery in database
const delivery = await prisma.delivery.update({
where: { id },
data: {
status: status as DeliveryStatusValue,
},
});

return res.status(200).json({
success: true,
message: "Delivery status updated successfully",
delivery,
});

} catch (error) {
console.error("Update delivery status error:", error);

if (
typeof error === "object" &&
error !== null &&
"code" in error &&
error.code === "P2025"
) {
return res.status(404).json({
success: false,
message: "Delivery not found",
});
}

return res.status(500).json({
success: false,
message: "Failed to update delivery status",
});
}
};


