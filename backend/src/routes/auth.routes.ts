import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";

export const authRouter = Router();

authRouter.post("/login", async (req, res, next) => {
  try {
    const data = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() }, include: { sector: true } });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      return res.status(401).json({ message: "E-mail ou senha inválidos." });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role, sectorId: user.sectorId },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: (process.env.JWT_EXPIRES_IN || "8h") as any }
    );
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, sector: user.sector?.name ?? null, sectorId: user.sectorId } });
  } catch (e) { next(e); }
});

authRouter.get("/me", authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, include: { sector: true }, omit: { passwordHash: true } });
  if (!user) return res.status(404).json({ message: "Usuário não encontrado." });
  return res.json(user);
});
