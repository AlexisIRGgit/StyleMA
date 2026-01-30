import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../config/db";

export async function getUsers(_req: Request, res: Response): Promise<void> {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(users);
}

export async function getUserById(req: Request, res: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id as string },
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  });
  if (!user) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  res.json(user);
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const { name, email, role, password } = req.body;

  const data: Record<string, unknown> = {};
  if (name) data.name = name;
  if (email) data.email = email;
  if (role) data.role = role;
  if (password) data.password = await bcrypt.hash(password, 10);

  const user = await prisma.user.update({
    where: { id: req.params.id as string },
    data,
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  });
  res.json(user);
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  await prisma.user.delete({ where: { id: req.params.id as string } });
  res.json({ message: "Usuario eliminado" });
}
