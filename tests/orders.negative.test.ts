import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

describe("Orders API — Negative & Edge Case Tests (400 / 404 / 409)", () => {
  const duplicateCustomer = `NEG_TEST_User_${Date.now()}`;
  const fakeUuid = "00000000-0000-0000-0000-000000000000";

  // Cleanup: After all tests, delete any test data created during these negative tests
  afterAll(async () => {
    await prisma.order.deleteMany({
      where: {
        customerName: {
          startsWith: "NEG_TEST_",
        },
      },
    });
    await prisma.$disconnect();
  });

  it("1. POST /api/v1/orders — Invalid fields (spaces/negative amount) par 400 de", async () => {
    const response = await request(app)
      .post("/api/v1/orders")
      .send({
        customerName: "   ",
        item: "A",
        amount: -50,
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation Failed");
    expect(Array.isArray(response.body.details)).toBe(true);
    expect(response.body.details.length).toBe(3);
  });

  it("2. POST /api/v1/orders — Broken JSON syntax par 400 Invalid JSON de", async () => {
    const response = await request(app)
      .post("/api/v1/orders")
      .set("Content-Type", "application/json")
      .send('{"customerName": "Diwakar", "amount": }');

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid JSON");
  });

  it("3. POST /api/v1/orders — Same customer + item ke duplicate PENDING order par 409 de", async () => {
    const payload = {
      customerName: duplicateCustomer,
      item: "Ultrawide Monitor",
      amount: 650,
    };

    // Pehla order 201 Created hona chahiye
    const firstRes = await request(app).post("/api/v1/orders").send(payload);
    expect(firstRes.status).toBe(201);

    // Bilkul same order dubara bhejne par 409 Conflict aana chahiye
    const duplicateRes = await request(app).post("/api/v1/orders").send(payload);
    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.error).toBe("Duplicate Order");
    expect(duplicateRes.body.existingOrderId).toBe(firstRes.body.data.id);
  });

  it("4. GET /api/v1/orders/:id — Non-existent UUID par 404 Not Found de", async () => {
    const response = await request(app).get(`/api/v1/orders/${fakeUuid}`);

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Order not found");
  });

  it("5. PATCH /api/v1/orders/:id — Invalid status enum par 400 Validation Failed de", async () => {
    const response = await request(app)
      .patch(`/api/v1/orders/${fakeUuid}`)
      .send({ status: "SHIPPED" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation Failed");
  });

  it("6. PATCH & DELETE /api/v1/orders/:id — Non-existent UUID par 404 Not Found de", async () => {
    const patchRes = await request(app)
      .patch(`/api/v1/orders/${fakeUuid}`)
      .send({ status: "COMPLETED" });
    expect(patchRes.status).toBe(404);
    expect(patchRes.body.error).toBe("Order not found");

    const deleteRes = await request(app).delete(`/api/v1/orders/${fakeUuid}`);
    expect(deleteRes.status).toBe(404);
    expect(deleteRes.body.error).toBe("Order not found");
  });
});