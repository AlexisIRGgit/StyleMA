import { Request, Response } from "express";
import prisma from "../config/db";

export async function getClients(req: Request, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = (req.query.search as string) || "";

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
        ],
      }
    : {};

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.client.count({ where }),
  ]);

  res.json({ clients, total, page, totalPages: Math.ceil(total / limit) });
}

export async function getClientById(req: Request, res: Response): Promise<void> {
  const client = await prisma.client.findUnique({ where: { id: req.params.id as string } });
  if (!client) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }
  res.json(client);
}

export async function createClient(req: Request, res: Response): Promise<void> {
  const { name, email, phone, address } = req.body;

  if (!name) {
    res.status(400).json({ error: "El nombre es requerido" });
    return;
  }

  const client = await prisma.client.create({
    data: { name, email, phone, address },
  });
  res.status(201).json(client);
}

export async function updateClient(req: Request, res: Response): Promise<void> {
  const { name, email, phone, address } = req.body;
  const client = await prisma.client.update({
    where: { id: req.params.id as string },
    data: { name, email, phone, address },
  });
  res.json(client);
}

export async function deleteClient(req: Request, res: Response): Promise<void> {
  await prisma.client.delete({ where: { id: req.params.id as string } });
  res.json({ message: "Cliente eliminado" });
}
