import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("Health Check Endpoint", () => {
  it("GET /health should return 200 OK with HEALTHY status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("HEALTHY");
    expect(response.body.service).toBe("my-backend-api");
    expect(response.body.timestamp).toBeDefined();
  });
});