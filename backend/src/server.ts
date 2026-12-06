import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import "dotenv/config";
import { prisma } from "./lib/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import deliveryRoutes from "./routes/delivery.routes.js";
import driverRoutes from "./routes/driver.routes.js";
import dispatchRoutes from "./routes/dispatch.routes.js"; 

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

//Auth routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/dispatch", dispatchRoutes);

// Health check route
app.get("/api/health", (_req, res) => {
res.status(200).json({
success: true,
message: "DispatchOps API is running",
timestamp: new Date().toISOString(),
});
});

// Database health check
app.get("/api/db-health", async (_req, res) => {
try {
await prisma.$queryRaw`SELECT 1`;

res.status(200).json({
success: true,
message: "PostgreSQL connected successfully",
});
} catch (error) {
console.error("Database connection failed:", error);

res.status(500).json({
success: false,
message: "Database connection failed",
});
}
});

// Start server
app.listen(PORT, () => {
console.log(`DispatchOps API running on port ${PORT}`);
});

