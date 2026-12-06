import { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { prisma } from "../lib/prisma.js";

// Assign a delivery to an available driver
export const assignDelivery = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { deliveryId, driverUserId } = req.body;

    // Validate required fields
    if (
      typeof deliveryId !== "string" ||
      !deliveryId.trim() ||
      typeof driverUserId !== "string" ||
      !driverUserId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Delivery ID and driver user ID are required",
      });
    }

    // Check delivery
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId.trim() },
    });

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: "Delivery not found",
      });
    }

    if (delivery.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending deliveries can be assigned",
      });
    }

    if (delivery.assignedDriverId) {
      return res.status(409).json({
        success: false,
        message: "Delivery is already assigned",
      });
    }

    // Check driver account and profile
    const driver = await prisma.user.findUnique({
      where: { id: driverUserId.trim() },
      include: {
        driverProfile: true,
      },
    });

    if (!driver || driver.role !== "DRIVER" || !driver.driverProfile) {
      return res.status(404).json({
        success: false,
        message: "Valid registered driver not found",
      });
    }

    if (!driver.isActive) {
      return res.status(400).json({
        success: false,
        message: "Driver account is inactive",
      });
    }

    if (!driver.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Driver is currently unavailable",
      });
    }

    // Atomically assign delivery and claim driver
    const result = await prisma.$transaction(async (tx) => {
      const claimedDelivery = await tx.delivery.updateMany({
        where: {
          id: delivery.id,
          status: "PENDING",
          assignedDriverId: null,
        },
        data: {
          assignedDriverId: driver.id,
          status: "ASSIGNED",
        },
      });

      if (claimedDelivery.count !== 1) {
        throw new Error("DELIVERY_NOT_AVAILABLE");
      }

      const claimedDriver = await tx.user.updateMany({
        where: {
          id: driver.id,
          role: "DRIVER",
          isActive: true,
          isAvailable: true,
        },
        data: {
          isAvailable: false,
        },
      });

      if (claimedDriver.count !== 1) {
        throw new Error("DRIVER_NOT_AVAILABLE");
      }

      return await tx.delivery.findUnique({
        where: { id: delivery.id },
        include: {
          assignedDriver: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Delivery assigned successfully",
      delivery: result,
    });
  } catch (error) {
    console.error("Assign delivery error:", error);

    if (error instanceof Error) {
      if (error.message === "DELIVERY_NOT_AVAILABLE") {
        return res.status(409).json({
          success: false,
          message: "Delivery is no longer available for assignment",
        });
      }

      if (error.message === "DRIVER_NOT_AVAILABLE") {
        return res.status(409).json({
          success: false,
          message: "Driver is no longer available",
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to assign delivery",
    });
  }
};

// Reassign an assigned delivery to another available driver
export const reassignDelivery = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { deliveryId, newDriverUserId } = req.body;

    if (
      typeof deliveryId !== "string" ||
      !deliveryId.trim() ||
      typeof newDriverUserId !== "string" ||
      !newDriverUserId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Delivery ID and new driver user ID are required",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.findUnique({
        where: { id: deliveryId.trim() },
      });

      if (!delivery) {
        return {
          httpStatus: 404,
          body: { success: false, message: "Delivery not found" },
        };
      }

      if (delivery.status !== "ASSIGNED" || !delivery.assignedDriverId) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            message: "Only assigned deliveries can be reassigned",
          },
        };
      }

      if (delivery.assignedDriverId === newDriverUserId.trim()) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            message: "Delivery is already assigned to this driver",
          },
        };
      }

      const newDriver = await tx.user.findUnique({
        where: { id: newDriverUserId.trim() },
        include: { driverProfile: true },
      });

      if (
        !newDriver ||
        newDriver.role !== "DRIVER" ||
        !newDriver.driverProfile
      ) {
        return {
          httpStatus: 404,
          body: {
            success: false,
            message: "Valid registered driver not found",
          },
        };
      }

      if (!newDriver.isActive) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            message: "New driver account is inactive",
          },
        };
      }

      const claimedDriver = await tx.user.updateMany({
        where: {
          id: newDriver.id,
          role: "DRIVER",
          isActive: true,
          isAvailable: true,
        },
        data: { isAvailable: false },
      });

      if (claimedDriver.count !== 1) {
        return {
          httpStatus: 409,
          body: {
            success: false,
            message: "New driver is currently unavailable",
          },
        };
      }

      const updatedCount = await tx.delivery.updateMany({
        where: {
          id: delivery.id,
          status: "ASSIGNED",
          assignedDriverId: delivery.assignedDriverId,
        },
        data: {
          assignedDriverId: newDriver.id,
        },
      });

      if (updatedCount.count !== 1) {
        throw new Error("REASSIGNMENT_CONFLICT");
      }

      const otherActiveDelivery = await tx.delivery.findFirst({
        where: {
          assignedDriverId: delivery.assignedDriverId,
          id: { not: delivery.id },
          status: {
            in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
          },
        },
      });

      if (!otherActiveDelivery) {
        await tx.user.updateMany({
          where: {
            id: delivery.assignedDriverId,
            isActive: true,
          },
          data: {
            isAvailable: true,
          },
        });
      }

      const updatedDelivery = await tx.delivery.findUnique({
        where: { id: delivery.id },
        include: {
          assignedDriver: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });

      return {
        httpStatus: 200,
        body: {
          success: true,
          message: "Delivery reassigned successfully",
          delivery: updatedDelivery,
        },
      };
    });

    return res.status(result.httpStatus).json(result.body);
  } catch (error) {
    console.error("Reassign delivery error:", error);

    if (
      error instanceof Error &&
      error.message === "REASSIGNMENT_CONFLICT"
    ) {
      return res.status(409).json({
        success: false,
        message: "Delivery assignment changed. Please try again",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to reassign delivery",
    });
  }
};

// Get all active dispatches
export const getActiveDispatches = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const deliveries = await prisma.delivery.findMany({
      where: {
        status: {
          in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
        },
        assignedDriverId: {
          not: null,
        },
      },
      include: {
        assignedDriver: {
          select: {
            id: true,
            name: true,
            email: true,
            isAvailable: true,
            driverProfile: {
              select: {
                phone: true,
                vehicleType: true,
                vehicleNumber: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: deliveries.length,
      deliveries,
    });
  } catch (error) {
    console.error("Get active dispatches error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch active dispatches",
    });
  }
};