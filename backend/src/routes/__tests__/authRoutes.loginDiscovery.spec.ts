jest.mock("../../controllers/SessionController", () => ({
  store: jest.fn((_req, res) => res.status(200).json({ route: "store" })),
  identify: jest.fn((_req, res) => res.status(200).json({ route: "identify" })),
  activation: jest.fn(),
  setupPassword: jest.fn(),
  impersonate: jest.fn(),
  backToSuper: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  me: jest.fn()
}));
jest.mock("../../controllers/SocialAuthController", () => ({
  providers: jest.fn(),
  google: jest.fn()
}));
jest.mock("../mobileAuthRoutes", () => {
  const { Router } = jest.requireActual("express");
  return { __esModule: true, default: Router() };
});
jest.mock("../../middleware/isAuth", () => jest.fn());
jest.mock("../../middleware/isSuper", () => jest.fn());
jest.mock("../../controllers/LoginDiscoveryController", () => ({
  discover: jest.fn((_req, res) => res.status(200).json({ route: "discover" })),
  select: jest.fn((_req, res) => res.status(200).json({ route: "select" }))
}));

import express from "express";
import request from "supertest";
import authRoutes from "../authRoutes";
import * as SessionController from "../../controllers/SessionController";

const app = express();
app.use(express.json());
app.use("/auth", authRoutes);

const saved = process.env.LOGIN_DISCOVERY_ENABLED;
afterAll(() => {
  if (saved === undefined) delete process.env.LOGIN_DISCOVERY_ENABLED;
  else process.env.LOGIN_DISCOVERY_ENABLED = saved;
});

describe("authRoutes: descoberta de login", () => {
  it.each(["true", "false"])(
    "mantem /login e /login/identify nos handlers atuais (flag=%s)",
    async flag => {
      process.env.LOGIN_DISCOVERY_ENABLED = flag;
      const login = await request(app).post("/auth/login").send({});
      const identify = await request(app).post("/auth/login/identify").send({});
      expect(login.body).toEqual({ route: "store" });
      expect(identify.body).toEqual({ route: "identify" });
      expect(SessionController.store).toHaveBeenCalled();
    }
  );

  it("monta /login/discover e /login/select atras da flag", async () => {
    process.env.LOGIN_DISCOVERY_ENABLED = "false";
    expect((await request(app).post("/auth/login/discover")).status).toBe(404);
    expect((await request(app).post("/auth/login/select")).status).toBe(404);

    process.env.LOGIN_DISCOVERY_ENABLED = "true";
    const discover = await request(app)
      .post("/auth/login/discover")
      .send({ email: "a@example.com" });
    const select = await request(app).post("/auth/login/select").send({});
    expect(discover.body).toEqual({ route: "discover" });
    expect(select.body).toEqual({ route: "select" });
  });
});
