import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { assignDelivery, reassignDelivery, getActiveDispatches } from "../controllers/dispatch.controller.js";

const router = Router();

router.post(
  "/assign",
  authenticate,
  authorize("ADMIN", "DISPATCHER"),
  assignDelivery
);

router.patch(
  "/reassign",
  authenticate,
  authorize("ADMIN", "DISPATCHER"),
  reassignDelivery
);

router.get(
  "/active",
  authenticate,
  authorize("ADMIN", "DISPATCHER"),
  getActiveDispatches
);

export default router;