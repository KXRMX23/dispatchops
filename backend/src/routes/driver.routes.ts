import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

import {
createDriver,
getAllDrivers,
getDriverById,
updateDriver,
deleteDriver,
updateDriverAvailability,
updateDriverActivation,
} from "../controllers/driver.controller.js";

const router = Router();

// Create driver profile
router.post(
"/",
authenticate,
authorize("ADMIN", "DISPATCHER"),
createDriver
);

// Get all drivers
router.get(
"/",
authenticate,
authorize("ADMIN", "DISPATCHER"),
getAllDrivers
);

// Get driver by ID
router.get(
"/:id",
authenticate,
authorize("ADMIN", "DISPATCHER"),
getDriverById
);

// Update driver profile
router.patch(
"/:id",
authenticate,
authorize("ADMIN", "DISPATCHER"),
updateDriver
);

// Delete driver profile (Admin only)
router.delete(
"/:id",
authenticate,
authorize("ADMIN"),
deleteDriver
);

// Update driver availability
router.patch(
  "/:id/availability",
  authenticate,
  authorize("ADMIN", "DISPATCHER"),
  updateDriverAvailability
);

// Activate or deactivate driver (Admin only)
router.patch(
  "/:id/activation",
  authenticate,
  authorize("ADMIN"),
  updateDriverActivation
);

export default router;

