import "dotenv"
import express, { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "./db.js";

const app = express();
const PORT = 3000;

// Incoming JSON requests ko samajhne ke liye
app.use(express.json());
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`New Request: ${req.method} ${req.url}`);
  next();
});

// 1. Order ka TypeScript blueprint
interface Order {
  id: string;
  customerName: string;
  item: string;
  amount: number;
  status: "PENDING" | "COMPLETED";
}

// 2. Zod Validation Schema (Strict rules)
const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name kam se kam 2 characters ka hona chahiye"),
  item: z.string().trim().min(2, "Item name kam se kam 2 characters ka hona chahiye"),
  amount: z.number().positive("Amount 0 se bada hona chahiye"),
});

// 3. Temporary dummy data
const orders: Order[] = [
  {
    id: "ord-101",
    customerName: "Diwakar",
    item: "Mechanical Keyboard",
    amount: 180,
    status: "COMPLETED",
  },
  {
    id: "ord-102",
    customerName: "Harry",
    item: "4K Monitor",
    amount: 450,
    status: "PENDING",
  },
];

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "HEALTHY",
    service: "my-backend-api",
    timestamp: new Date().toISOString(),
  });
});

// GET all orders
app.get("/api/v1/orders", (req: Request, res: Response) => {
  res.status(200).json({
    count: orders.length,
    data: orders,
  });
});

// GET single order by ID
app.get("/api/v1/orders/:id", (req: Request, res: Response) => {
  const orderId = req.params.id;
  const foundOrder = orders.find((order) => order.id === orderId);

  if (!foundOrder) {
    res.status(404).json({
      error: "Order not found",
      message: `ID '${orderId}' wala koi order nahi mila`,
    });
    return;
  }

  res.status(200).json({ data: foundOrder });
});

// POST create a new order (with Zod validation)
app.post("/api/v1/orders",async (req: Request, res: Response) => {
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

  //send the new order to the database using Prisma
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

// 4. Clean JSON Error Handler (Broken JSON syntax par HTML stack trace rokne ke liye)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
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

app.listen(PORT, () => {
  console.log(`Server chal raha hai: http://localhost:${PORT}`);
});
	