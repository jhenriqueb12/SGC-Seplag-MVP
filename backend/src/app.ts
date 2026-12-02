import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";
import { contractsRouter } from "./routes/contracts.routes";

export const app = express();
app.use(cors({ origin: (process.env.CORS_ORIGIN || "http://localhost:8080").split(",") }));
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "sgc-api" }));
app.use("/api/auth", authRouter);
app.use("/api/contracts", contractsRouter);
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Erro interno do servidor." });
});
