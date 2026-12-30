import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { serializeMessage } from "../lib/serialize";

export async function getMessages(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.userId!;
    const chatId = Array.isArray(req.params.chatId) ? req.params.chatId[0] : req.params.chatId;

    const chat = await prisma.chat.findFirst({
      where: { id: chatId, participants: { some: { id: userId } } },
      select: { id: true },
    });

    if (!chat) {
      res.status(404).json({ message: "Chat not found" });
      return;
    }

    const messages = await prisma.message.findMany({
      where: { chatId: chat.id },
      include: { sender: { select: { id: true, name: true, email: true, avatar: true } } },
      orderBy: { createdAt: "asc" },
    });

    res.json(messages.map(serializeMessage));
  } catch (error) {
    res.status(500);
    next(error);
  }
}
