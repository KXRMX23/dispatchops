import { Router, type Response } from "express";
import { authenticate, type AuthRequest } from "../middleware/auth.middleware.js";
import { prisma } from "../lib/prisma.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Protected route - Get current user
router.get("/me", authenticate, (req: AuthRequest, res: Response) => {
return res.status(200).json({
success: true,
message: "Authenticated user retrieved successfully",
user: req.user,
});
});

// Admin route - Get all users
router.get(
"/",
authenticate,
authorize("ADMIN"),
async (_req, res: Response) => {
try {
const users = await prisma.user.findMany({
select: {
id: true,
name: true,
email: true,
role: true,
createdAt: true,
updatedAt: true,
},
orderBy: {
createdAt: "desc",
},
});

return res.status(200).json({
success: true,
message: "Users retrieved successfully",
count: users.length,
users,
});
} catch (error) {
console.error("Get users error:", error);

return res.status(500).json({
success: false,
message: "Failed to retrieve users",
});
}
}
);


export default router;
