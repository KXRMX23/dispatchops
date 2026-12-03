import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface AuthRequest extends Request {
user?: {
userId: string;
role: string;
};
}

export const authenticate = (
req: AuthRequest,
res: Response,
next: NextFunction
) => {
try {
const authHeader = req.headers.authorization;

if (!authHeader || !authHeader.startsWith("Bearer ")) {
return res.status(401).json({
success: false,
message: "Authentication token required",
});
}

const token = authHeader.split(" ")[1];

const decoded = jwt.verify(
token,
process.env.JWT_SECRET as string
) as { userId: string; role: string };

req.user = {
userId: decoded.userId,
role: decoded.role,
};

next();
} catch (error) {
return res.status(401).json({
success: false,
message: "Invalid or expired token",
});
}
};

export { AuthRequest };

