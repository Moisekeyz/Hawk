import { Server as HttpServer } from "http";
import { Server as SocketServer, Socket } from "socket.io";
import { verifyToken } from "@clerk/express";
import { prisma } from "../lib/prisma";
import { serializeMessage } from "../lib/serialize";

export const onlineUsers: Map<string, string> = new Map();

export const initializeSocket = (httpServer: HttpServer) => {
  const allowedOrigins = ["http://localhost:8081", process.env.FRONTEND_URL].filter(
    (origin): origin is string => Boolean(origin)
  );

  const io = new SocketServer(httpServer, { cors: { origin: allowedOrigins } });

  io.use(async (socket: Socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Authentication error"));

    try {
      const session = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY! });
      const user = await prisma.user.findUnique({
        where: { clerkId: session.sub },
        select: { id: true },
      });
      if (!user) return next(new Error("User not found"));

      socket.data.userId = user.id;
      next();
    } catch {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;

    socket.emit("online-users", { userIds: Array.from(onlineUsers.keys()) });

    onlineUsers.set(userId, socket.id);
    socket.broadcast.emit("user-online", { userId });

    socket.join(`user:${userId}`);

    socket.on("join-chat", (chatId: string) => {
      socket.join(`chat:${chatId}`);
    });

    socket.on("leave-chat", (chatId: string) => {
      socket.leave(`chat:${chatId}`);
    });

    socket.on("send-message", async (data: { chatId: string; text: string }) => {
      try {
        const { chatId, text } = data;

        const chat = await prisma.chat.findFirst({
          where: { id: chatId, participants: { some: { id: userId } } },
          select: { id: true, participants: { select: { id: true } } },
        });
        if (!chat) {
          socket.emit("socket-error", { message: "Chat not found" });
          return;
        }

        const message = await prisma.message.create({
          data: { chatId: chat.id, senderId: userId, text },
          include: { sender: { select: { id: true, name: true, email: true, avatar: true } } },
        });

        await prisma.chat.update({
          where: { id: chat.id },
          data: { lastMessageId: message.id, lastMessageAt: new Date() },
        });

        const payload = serializeMessage(message);

        io.to(`chat:${chatId}`).emit("new-message", payload);

        for (const participant of chat.participants) {
          io.to(`user:${participant.id}`).emit("new-message", payload);
        }
      } catch {
        socket.emit("socket-error", { message: "Failed to send message" });
      }
    });

    socket.on("typing", async (data: { chatId: string; isTyping: boolean }) => {
      const typingPayload = { userId, chatId: data.chatId, isTyping: data.isTyping };

      socket.to(`chat:${data.chatId}`).emit("typing", typingPayload);

      try {
        const chat = await prisma.chat.findUnique({
          where: { id: data.chatId },
          select: { participants: { select: { id: true } } },
        });
        const otherParticipant = chat?.participants.find((p) => p.id !== userId);
        if (otherParticipant) {
          socket.to(`user:${otherParticipant.id}`).emit("typing", typingPayload);
        }
      } catch {
        // typing indicator is best-effort
      }
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(userId);
      socket.broadcast.emit("user-offline", { userId });
    });
  });

  return io;
};
