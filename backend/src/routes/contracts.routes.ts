import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";

export const contractsRouter = Router();
contractsRouter.use(authenticate);

const contractSchema = z.object({
  number: z.string().min(1),
  processNumber: z.string().min(1),
  object: z.string().min(1),
  supplier: z.string().min(1),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  alertMonths: z.number().int().min(0).max(24).default(3),
  value: z.number().nonnegative().optional().nullable(),
  status: z.enum(["VIGENTE", "ENCERRADO", "SUSPENSO", "RESCINDIDO"]).default("VIGENTE"),
  sectorId: z.string().optional()
});

contractsRouter.get("/", async (req, res, next) => {
  try {
    const where = req.user!.role === "ADMIN" ? {} : { sectorId: req.user!.sectorId ?? "__none__" };
    const items = await prisma.contract.findMany({ where, include: { sector: true }, orderBy: { createdAt: "desc" } });
    res.json(items);
  } catch (e) { next(e); }
});

contractsRouter.post("/", async (req, res, next) => {
  try {
    if (req.user!.role === "CONSULTA") return res.status(403).json({ message: "Perfil somente leitura." });
    const data = contractSchema.parse(req.body);
    const sectorId = req.user!.role === "ADMIN" ? data.sectorId : req.user!.sectorId;
    if (!sectorId) return res.status(400).json({ message: "Setor é obrigatório." });
    const item = await prisma.contract.create({ data: { ...data, sectorId, startDate: data.startDate ? new Date(data.startDate) : null, endDate: data.endDate ? new Date(data.endDate) : null } });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

contractsRouter.put("/:id", async (req, res, next) => {
  try {
    if (req.user!.role === "CONSULTA") return res.status(403).json({ message: "Perfil somente leitura." });
    const existing = await prisma.contract.findUnique({ where: { id: req.params.id } });
    if (!existing || (req.user!.role !== "ADMIN" && existing.sectorId !== req.user!.sectorId)) return res.status(404).json({ message: "Contrato não encontrado." });
    const data = contractSchema.partial().parse(req.body);
    const item = await prisma.contract.update({ where: { id: existing.id }, data: { ...data, sectorId: existing.sectorId, startDate: data.startDate === undefined ? undefined : data.startDate ? new Date(data.startDate) : null, endDate: data.endDate === undefined ? undefined : data.endDate ? new Date(data.endDate) : null } });
    res.json(item);
  } catch (e) { next(e); }
});

contractsRouter.delete("/:id", async (req, res, next) => {
  try {
    if (req.user!.role !== "ADMIN") return res.status(403).json({ message: "Somente administrador pode excluir contratos." });
    await prisma.contract.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { next(e); }
});
