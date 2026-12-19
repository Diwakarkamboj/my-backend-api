import { Router, Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const SALT_ROUNDS = 10;

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Please provide a valid email address")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password cannot exceed 72 characters"),
});

export function createAuthRouter(prisma: PrismaClient) {
  const router = Router();

  // POST /api/v1/auth/register
  router.post(
    "/register",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const validation = registerSchema.safeParse(req.body);
        if (!validation.success) {
          res.status(400).json({
            error: "Validation failed",
            details: validation.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
            })),
          });
          return;
        }

        const { name, email, password } = validation.data;

        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        if (existingUser) {
          res.status(409).json({
            error: "An account with this email already exists",
          });
          return;
        }

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        const user = await prisma.user.create({
          data: {
            name,
            email,
            passwordHash,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        });

        res.status(201).json({
          message: "User registered successfully",
          user,
        });
      } catch (error: unknown) {
        // Handle race condition if two identical emails hit at the exact same millisecond
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          (error as { code?: string }).code === "P2002"
        ) {
          res.status(409).json({
            error: "An account with this email already exists",
          });
          return;
        }
        next(error);
      }
    }
  );

  return router;
}