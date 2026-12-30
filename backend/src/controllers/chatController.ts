import type { NextFunction, Response } from "express";
import type { AuthRequest } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { serializeChat } from "../lib/serialize";

const chatInclude = {
  participants: { select: { id: true, name: true, email: true, avatar: true } },
  lastMessage: { select: { id: true, text: true, senderId: true, createdAt: true } },
} as const;

export async function getChats(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.userId!;

    const chats = await prisma.chat.findMany({
      where: { participants: { some: { id: userId } } },
      include: chatInclude,
      orderBy: [{ lastMessageAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    });

    res.json(chats.map((chat) => serializeChat(chat, userId)));
  } catch (error) {
    res.status(500);
    next(error);
  }
}

export async function getOrCreateChat(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.userId!;
    const rawParticipantId = Array.isArray(req.params.participantId)
      ? req.params.participantId[0]
      : req.params.participantId;
    const participantId = typeof rawParticipantId === "string" ? rawParticipantId : "";

    if (!participantId) {
      res.status(400).json({ message: "Participant ID is required" });
      return;
    }

    if (participantId === userId) {
      res.status(400).json({ message: "Cannot create chat with yourself" });
      return;
    }

    const target = await prisma.user.findUnique({
      where: { id: participantId },
      select: { id: true },
    });
    if (!target) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    let chat = await prisma.chat.findFirst({
      where: {
        AND: [
          { participants: { some: { id: userId } } },
          { participants: { some: { id: participantId } } },
        ],
      },
      include: chatInclude,
    });

    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          participants: { connect: [{ id: userId }, { id: participantId }] },
        },
        include: chatInclude,
      });
    }

    res.json(serializeChat(chat, userId));
  } catch (error) {
    res.status(500);
    next(error);
  }
}
