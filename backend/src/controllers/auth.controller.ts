import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // Validate required fields
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8 ||
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email and password (minimum 8 characters) are required",
      });
    }

    // Check if user already exists
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Public registration always creates a DISPATCHER.
    // ADMIN and DRIVER roles must be assigned through authorized workflows.
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        name: name.trim(),
        role: "DISPATCHER",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
try {
const { email, password } = req.body;

// Validate required fields
if (!email || !password) {
return res.status(400).json({
success: false,
message: "Email and password are required",
});
}

// Find user
const user = await prisma.user.findUnique({
where: { email },
});

if (!user) {
return res.status(401).json({
success: false,
message: "Invalid email or password",
});
}

// Compare passwords
const isPasswordValid = await bcrypt.compare(
password,
user.password
);

if (!isPasswordValid) {
return res.status(401).json({
success: false,
message: "Invalid email or password",
});
}

// Generate JWT
const token = jwt.sign(
{
userId: user.id,
role: user.role,
},
process.env.JWT_SECRET!,
{ expiresIn: "1d" }
);

// Send response
return res.status(200).json({
success: true,
message: "Login successful",
token,
user: {
id: user.id,
email: user.email,
name: user.name,
role: user.role,
},
});
} catch (error) {
console.error("Login error:", error);

return res.status(500).json({
success: false,
message: "Internal server error",
});
}
};
