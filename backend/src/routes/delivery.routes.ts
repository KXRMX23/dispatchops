import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

import {
  createDelivery,
  getAllDeliveries,
  updateDeliveryStatus,
  getMyAssignedDeliveries,
  updateMyDeliveryStatus,
} from "../controllers/delivery.controller.js";

const router = Router();

// Create a new delivery
router.post(
  "/",
  authenticate,
  createDelivery
);

// Get all deliveries
router.get(
  "/",
  authenticate,
  getAllDeliveries
);

// Get deliveries assigned to the logged-in driver
router.get(
  "/my-assigned",
  authenticate,
  authorize("DRIVER"),
  getMyAssignedDeliveries
);

// Allow drivers to update their own delivery status
router.patch(
  "/:id/my-status",
  authenticate,
  authorize("DRIVER"),
  updateMyDeliveryStatus
);

// Update delivery status (Admin and Dispatcher only)
router.patch(
  "/:id/status",
  authenticate,
  authorize("ADMIN", "DISPATCHER"),
  updateDeliveryStatus
);

export default router;

