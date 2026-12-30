import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { serializeUser } from "../lib/serialize";

export async function getUsers(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      where: { id: { not: req.userId! } },
      select: { id: true, name: true, email: true, avatar: true, createdAt: true, updatedAt: true },
      orderBy: { createdAt: "asc" },
      take: 50,
    });

    res.json(users.map(serializeUser));
  } catch (error) {
    res.status(500);
    next(error);
  }
}
