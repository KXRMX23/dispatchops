import { Router, type Response } from "express";
import { authenticate, type AuthRequest } from "../middleware/auth.middleware.js";

const router = Router();

// Protected route - Get current user
router.get("/me", authenticate, (req: AuthRequest, res: Response) => {
return res.status(200).json({
success: true,
message: "Authenticated user retrieved successfully",
user: req.user,
});
});


export default router;
