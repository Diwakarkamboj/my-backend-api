import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

describe("Orders API — Happy Path Integration Tests", () => {
  const testCustomer = `E2E_TEST_Diwakar_${Date.now()}`;
  let createdOrderId = "";

  // After every run we will delete all test data from the database to keep it clean
  afterAll(async () => {
    await prisma.order.deleteMany({
      where: {
        customerName: {
          startsWith: "E2E_TEST_",
        },
      },
    });
    await prisma.$disconnect();
  });

  it("1. POST /api/v1/orders — Create a new order in PostgreSQL (201)", async () => {
    const response = await request(app)
      .post("/api/v1/orders")
      .send({
        customerName: testCustomer,
        item: "Keychron Q1 Pro",
        amount: 320,
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Order saved to PostgreSQL successfully");
    expect(response.body.data).toMatchObject({
      customerName: testCustomer,
      item: "Keychron Q1 Pro",
      amount: 320,
      status: "PENDING",
    });
    expect(response.body.data.id).toBeDefined();

    // Agle tests mein use karne ke liye generated UUID save kar lo
    createdOrderId = response.body.data.id;
  });

  it("2. GET /api/v1/orders — List all orders and verify the new order is included (200)", async () => {
    const response = await request(app).get("/api/v1/orders");

    expect(response.status).toBe(200);
    expect(response.body.count).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(response.body.data)).toBe(true);

    const foundInList = response.body.data.some(
      (order: { id: string }) => order.id === createdOrderId
    );
    expect(foundInList).toBe(true);
  });

  it("3. GET /api/v1/orders/:id — Fetching a single order by its exact UUID (200)", async () => {
    const response = await request(app).get(`/api/v1/orders/${createdOrderId}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(createdOrderId);
    expect(response.body.data.customerName).toBe(testCustomer);
  });

  it("4. PATCH /api/v1/orders/:id — Order status is updated to COMPLETED (200)", async () => {
    const response = await request(app)
      .patch(`/api/v1/orders/${createdOrderId}`)
      .send({ status: "COMPLETED" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Order status updated successfully");
    expect(response.body.data.status).toBe("COMPLETED");
  });

  it("5. DELETE /api/v1/orders/:id — Delete an order from database (200)", async () => {
    const response = await request(app).delete(`/api/v1/orders/${createdOrderId}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Order deleted from PostgreSQL successfully");
    expect(response.body.deletedId).toBe(createdOrderId);
  });
});