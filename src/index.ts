import express, { Request, Response, NextFunction } from "express";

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

//Temporary dummy data (to be replaced with a database in future)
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
    customerName: "John Doe",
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

// 3. GET all orders
app.get("/api/v1/orders", (req: Request, res: Response) => {
  res.status(200).json({
    count: orders.length,
    data: orders,
  });
});

// 4. GET single order by ID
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

// 5. POST create a new order
app.post("/api/v1/orders", (req: Request, res: Response) => {
  const { customerName, item, amount } = req.body;

  // Basic check ki zaroori fields aayi hain ya nahi
  if (!customerName || !item || typeof amount !== "number") {
    res.status(400).json({
      error: "Bad Request",
      message: "customerName, item, aur numeric amount dena zaroori hai",
    });
    return;
  }

  const newOrder: Order = {
    id: `ord-${orders.length + 101}`,
    customerName,
    item,
    amount,
    status: "PENDING",
  };

  orders.push(newOrder);

  res.status(201).json({
    message: "Order successfully created",
    data: newOrder,
  });
});

app.listen(PORT, () => {
  console.log(`Server chal raha hai: http://localhost:${PORT}`);
});

