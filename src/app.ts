import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "./db.js";
import { createAuthRouter } from "./routes/auth.routes.js";
export const app = express();

app.use(express.json());
app.use("/api/v1/auth", createAuthRouter(prisma));

// Zod Validation Schemas
const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name kam se kam 2 characters ka hona chahiye"),
  item: z.string().trim().min(2, "Item name kam se kam 2 characters ka hona chahiye"),
  amount: z.number().positive("Amount 0 se bada hona chahiye"),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"], {
    message: "Status sirf PENDING, COMPLETED, ya CANCELLED ho sakta hai",
  }),
});

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "HEALTHY",
    service: "my-backend-api",
    timestamp: new Date().toISOString(),
  });
});

// 1. GET all orders from PostgreSQL
app.get("/api/v1/orders", async (req: Request, res: Response) => {
  const allOrders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
  });

  res.status(200).json({
    count: allOrders.length,
    data: allOrders,
  });
});

// 2. GET single order by UUID from PostgreSQL
app.get("/api/v1/orders/:id", async (req: Request, res: Response) => {
  const orderId = String(req.params.id);

  const foundOrder = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!foundOrder) {
    res.status(404).json({
      error: "Order not found",
      message: `ID '${orderId}' wala koi order nahi mila`,
    });
    return;
  }

  res.status(200).json({ data: foundOrder });
});

// 3. POST create a new order (with Duplicate Check)
app.post("/api/v1/orders", async (req: Request, res: Response) => {
  const validation = createOrderSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      error: "Validation Failed",
      details: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const { customerName, item, amount } = validation.data;

  const existingPendingOrder = await prisma.order.findFirst({
    where: {
      customerName,
      item,
      status: "PENDING",
    },
  });

  if (existingPendingOrder) {
    res.status(409).json({
      error: "Duplicate Order",
      message: `'${customerName}' ke liye '${item}' ka ek PENDING order pehle se maujood hai`,
      existingOrderId: existingPendingOrder.id,
    });
    return;
  }

  const newOrder = await prisma.order.create({
    data: {
      customerName,
      item,
      amount,
    },
  });

  res.status(201).json({
    message: "Order saved to PostgreSQL successfully",
    data: newOrder,
  });
});

// 4. PATCH update order status in PostgreSQL
app.patch("/api/v1/orders/:id", async (req: Request, res: Response) => {
  const orderId = String(req.params.id);

  const validation = updateOrderStatusSchema.safeParse(req.body);
  if (!validation.success) {
    res.status(400).json({
      error: "Validation Failed",
      details: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!existingOrder) {
    res.status(404).json({
      error: "Order not found",
      message: `ID '${orderId}' wala koi order nahi mila`,
    });
    return;
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: { status: validation.data.status },
  });

  res.status(200).json({
    message: "Order status updated successfully",
    data: updatedOrder,
  });
});

// 5. DELETE order from PostgreSQL
app.delete("/api/v1/orders/:id", async (req: Request, res: Response) => {
  const orderId = String(req.params.id);

  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!existingOrder) {
    res.status(404).json({
      error: "Order not found",
      message: `ID '${orderId}' wala koi order nahi mila`,
    });
    return;
  }

  await prisma.order.delete({
    where: { id: orderId },
  });

  res.status(200).json({
    message: "Order deleted from PostgreSQL successfully",
    deletedId: orderId,
  });
});

// Clean JSON Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Server Error:", err.message);

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      error: "Invalid JSON",
      message: "Request body mein JSON syntax galat hai",
    });
    return;
  }

  res.status(500).json({
    error: "Internal Server Error",
    message: "Server par kuch gadbad ho gayi",
  });
});