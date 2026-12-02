import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export type AuthUser = { id: string; role: "ADMIN" | "GESTOR" | "CONSULTA"; sectorId: string | null };
declare global { namespace Express { interface Request { user?: AuthUser } } }

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Token não informado." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "dev-secret") as AuthUser;
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado." });
  }
}
