import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

// Create driver profile
export const createDriver = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      phone,
      licenseNumber,
      vehicleType,
      vehicleNumber,
    } = req.body;

    // Validate required fields
    if (
      typeof userId !== "string" ||
      !userId.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof licenseNumber !== "string" ||
      !licenseNumber.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID, phone and license number are required",
      });
    }

    // Validate optional fields
    if (
      (vehicleType !== undefined && vehicleType !== null &&
        typeof vehicleType !== "string") ||
      (vehicleNumber !== undefined && vehicleNumber !== null &&
        typeof vehicleNumber !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Vehicle type and number must be strings",
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== "DRIVER") {
      return res.status(400).json({
        success: false,
        message: "A valid DRIVER user account is required",
      });
    }

    if (!user.isActive) {
      return res.status(409).json({
        success: false,
        message: "Cannot create a profile for an inactive user",
      });
    }

    // Check existing profile
    const existingDriver = await prisma.driver.findUnique({
      where: { userId },
    });

    if (existingDriver) {
      return res.status(409).json({
        success: false,
        message: "Driver profile already exists",
      });
    }

    // Create driver profile
    const driver = await prisma.driver.create({
      data: {
        userId,
        phone: phone.trim(),
        licenseNumber: licenseNumber.trim(),
        vehicleType: vehicleType?.trim() || null,
        vehicleNumber: vehicleNumber?.trim() || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isAvailable: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Driver profile created successfully",
      driver,
    });

  } catch (error) {
    console.error("Create driver error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Phone, license number or vehicle number already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create driver profile",
    });
  }
};

// Get all drivers
export const getAllDrivers = async (
  req: Request,
  res: Response
) => {
  try {
    const drivers = await prisma.driver.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isAvailable: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      count: drivers.length,
      drivers,
    });
  } catch (error) {
    console.error("Get drivers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch drivers",
    });
  }
};


// Get driver by ID
export const getDriverById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    // Validate driver ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid driver ID is required",
      });
    }

    // Find driver
    const driver = await prisma.driver.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isAvailable: true,
          },
        },
      },
    });

    // Check if driver exists
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    return res.status(200).json({
      success: true,
      driver,
    });

  } catch (error) {
    console.error("Get driver error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch driver",
    });
  }
};

// Update driver
export const updateDriver = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid driver ID is required",
      });
    }

    const {
      phone,
      licenseNumber,
      vehicleType,
      vehicleNumber,
    } = req.body;

    // Check whether at least one field is provided
    if (
      phone === undefined &&
      licenseNumber === undefined &&
      vehicleType === undefined &&
      vehicleNumber === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required",
      });
    }

    // Validate phone
    if (
      phone !== undefined &&
      (typeof phone !== "string" || !phone.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone must be a valid non-empty string",
      });
    }

    // Validate license number
    if (
      licenseNumber !== undefined &&
      (typeof licenseNumber !== "string" || !licenseNumber.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "License number must be a valid non-empty string",
      });
    }

    // Validate optional vehicle fields
    if (
      (vehicleType !== undefined &&
        vehicleType !== null &&
        typeof vehicleType !== "string") ||
      (vehicleNumber !== undefined &&
        vehicleNumber !== null &&
        typeof vehicleNumber !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Vehicle type and number must be strings or null",
      });
    }

    // Check existing driver
    const existingDriver = await prisma.driver.findUnique({
      where: { id: id.trim() },
    });

    if (!existingDriver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Prepare update data
    const data: {
      phone?: string;
      licenseNumber?: string;
      vehicleType?: string | null;
      vehicleNumber?: string | null;
    } = {};

    if (phone !== undefined) {
      data.phone = phone.trim();
    }

    if (licenseNumber !== undefined) {
      data.licenseNumber = licenseNumber.trim();
    }

    if (vehicleType !== undefined) {
      data.vehicleType =
        typeof vehicleType === "string"
          ? vehicleType.trim() || null
          : null;
    }

    if (vehicleNumber !== undefined) {
      data.vehicleNumber =
        typeof vehicleNumber === "string"
          ? vehicleNumber.trim() || null
          : null;
    }

    // Update driver
    const updatedDriver = await prisma.driver.update({
      where: { id: id.trim() },
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isActive: true,
            isAvailable: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Driver updated successfully",
      driver: updatedDriver,
    });

  } catch (error) {
    console.error("Update driver error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Phone, license number or vehicle number already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update driver",
    });
  }
};


// Delete driver profile
export const deleteDriver = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid driver ID is required",
      });
    }

    const driver = await prisma.driver.findUnique({
      where: { id: id.trim() },
    });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: driver.userId },
        data: {
          isActive: false,
          isAvailable: false,
        },
      }),

      prisma.driver.delete({
        where: { id: id.trim() },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Driver profile deleted and user account deactivated successfully",
    });

  } catch (error) {
    console.error("Delete driver error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete driver",
    });
  }
};

// Update driver availability
export const updateDriverAvailability = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;
    const { isAvailable } = req.body;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid driver ID is required",
      });
    }

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be a boolean",
      });
    }

    const driver = await prisma.driver.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
    });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    if (isAvailable && !driver.user.isActive) {
      return res.status(409).json({
        success: false,
        message: "Inactive drivers cannot be marked available",
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: driver.userId },
      data: { isAvailable },
      select: {
        id: true,
        name: true,
        isAvailable: true,
        isActive: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Driver availability updated successfully",
      driver: updatedUser,
    });
  } catch (error) {
    console.error("Update driver availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update driver availability",
    });
  }
};


// Activate or deactivate driver
export const updateDriverActivation = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;
    const { isActive } = req.body;

    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid driver ID is required",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
    }

    const driver = await prisma.driver.findUnique({
      where: { id },
    });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: driver.userId },
      data: {
        isActive,
        ...(isActive === false && { isAvailable: false }),
      },
      select: {
        id: true,
        name: true,
        isActive: true,
        isAvailable: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Driver activated successfully"
        : "Driver deactivated successfully",
      driver: updatedUser,
    });
  } catch (error) {
    console.error("Update driver activation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update driver activation",
    });
  }
};




