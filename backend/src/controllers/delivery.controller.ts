import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export const createDelivery = async (
  req: Request,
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
  req: Request,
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
  req: Request,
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

    if (
      typeof status !== "string" ||
      !allowedDeliveryStatuses.includes(status as DeliveryStatusValue)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingDelivery = await tx.delivery.findUnique({
        where: { id: id.trim() },
      });

      if (!existingDelivery) {
        return {
          httpStatus: 404,
          body: {
            success: false,
            message: "Delivery not found",
          },
        };
      }


      let validNextStatuses: string[] = [];

      switch (existingDelivery.status) {
        case "PENDING":
          validNextStatuses = ["CANCELLED"];
          break;
        case "ASSIGNED":
          validNextStatuses = ["PICKED_UP", "CANCELLED"];
          break;
        case "PICKED_UP":
          validNextStatuses = ["IN_TRANSIT"];
          break;
        case "IN_TRANSIT":
          validNextStatuses = ["DELIVERED"];
          break;
        default:
          validNextStatuses = [];
      }

      if (!validNextStatuses.includes(status)) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            message: `Cannot change delivery from ${existingDelivery.status} to ${status}`,
          },
        };
      }

      const delivery = await tx.delivery.update({
        where: { id: existingDelivery.id },
        data: {
          status: status as DeliveryStatusValue,
        },
      });


      if (
        (status === "DELIVERED" || status === "CANCELLED") &&
        existingDelivery.assignedDriverId
      ) {
        const otherActiveDelivery = await tx.delivery.findFirst({
          where: {
            assignedDriverId: existingDelivery.assignedDriverId,
            id: { not: existingDelivery.id },
            status: {
              in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
            },
          },
        });

        
        if (!otherActiveDelivery) {
          await tx.user.updateMany({
            where: {
              id: existingDelivery.assignedDriverId,
              role: "DRIVER",
              isActive: true,
            },
            data: {
              isAvailable: true,
            },
          });
        }
      }

      return {
        httpStatus: 200,
        body: {
          success: true,
          message: "Delivery status updated successfully",
          delivery,
        },
      };
    });

    return res.status(result.httpStatus).json(result.body);
  } catch (error) {
    console.error("Update delivery status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status",
    });
  }
};

// Get assigned deliveries for the logged-in driver

export const getMyAssignedDeliveries = async (
  req: Request,
  res: Response
) => {
  try {
    const driverUserId = req.user!.userId;

    const deliveries = await prisma.delivery.findMany({
      where: {
        assignedDriverId: driverUserId,
        status: {
          in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
        },
      },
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
    console.error("Get my assigned deliveries error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assigned deliveries",
    });
  }
};

// Allow a driver to update the status of their own assigned delivery

export const updateMyDeliveryStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const driverUserId = req.user!.userId;
    const id = req.params.id;
    const { status } = req.body;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery ID",
      });
    }

    const allowedStatuses = [
      "PICKED_UP",
      "IN_TRANSIT",
      "DELIVERED",
    ] as const;

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status as (typeof allowedStatuses)[number])
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid driver delivery status",
      });
    }

    const nextStatus = status as (typeof allowedStatuses)[number];

    const result = await prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.findUnique({
        where: { id: id.trim() },
      });

      if (!delivery) {
        return {
          httpStatus: 404,
          body: {
            success: false,
            message: "Delivery not found",
          },
        };
      }

      // Verify that this delivery belongs to the logged-in driver
      if (delivery.assignedDriverId !== driverUserId) {
        return {
          httpStatus: 403,
          body: {
            success: false,
            message: "You are not assigned to this delivery",
          },
        };
      }

      const validNextStatuses: Record<string, string> = {
        ASSIGNED: "PICKED_UP",
        PICKED_UP: "IN_TRANSIT",
        IN_TRANSIT: "DELIVERED",
      };

      if (validNextStatuses[delivery.status] !== nextStatus) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            message: `Cannot change delivery from ${delivery.status} to ${status}`,
          },
        };
      }

      // Update only if the delivery still has its previous status
      const updatedCount = await tx.delivery.updateMany({
        where: {
          id: delivery.id,
          assignedDriverId: driverUserId,
          status: delivery.status,
        },
        data: {
          status: nextStatus,
        },
      });

      if (updatedCount.count !== 1) {
        return {
          httpStatus: 409,
          body: {
            success: false,
            message: "Delivery status changed. Please try again",
          },
        };
      }

      // Release the driver after successful delivery
      if (nextStatus === "DELIVERED") {
        const otherActiveDelivery = await tx.delivery.findFirst({
          where: {
            assignedDriverId: driverUserId,
            id: { not: delivery.id },
            status: {
              in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
            },
          },
        });

        if (!otherActiveDelivery) {
          await tx.user.updateMany({
            where: {
              id: driverUserId,
              role: "DRIVER",
              isActive: true,
            },
            data: {
              isAvailable: true,
            },
          });
        }
      }

      const updatedDelivery = await tx.delivery.findUnique({
        where: { id: delivery.id },
      });

      return {
        httpStatus: 200,
        body: {
          success: true,
          message: "Delivery status updated successfully",
          delivery: updatedDelivery,
        },
      };
    });

    return res.status(result.httpStatus).json(result.body);
  } catch (error) {
    console.error("Driver delivery status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status",
    });
  }
};