import type { User as PrismaUser, Message as PrismaMessage, Chat as PrismaChat } from "@prisma/client";

type UserPayload = Pick<PrismaUser, "id" | "name" | "email" | "avatar" | "createdAt" | "updatedAt">;

export const serializeUser = (user: UserPayload) => ({
  _id: user.id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

type MessageWithSender = PrismaMessage & {
  sender: Pick<PrismaUser, "id" | "name" | "email" | "avatar">;
};

export const serializeMessage = (message: MessageWithSender) => ({
  _id: message.id,
  chat: message.chatId,
  sender: {
    _id: message.sender.id,
    name: message.sender.name,
    email: message.sender.email,
    avatar: message.sender.avatar,
  },
  text: message.text,
  createdAt: message.createdAt,
  updatedAt: message.updatedAt,
});

type ChatWithRelations = PrismaChat & {
  participants: Pick<PrismaUser, "id" | "name" | "email" | "avatar">[];
  lastMessage: Pick<PrismaMessage, "id" | "text" | "senderId" | "createdAt"> | null;
};

export const serializeChat = (chat: ChatWithRelations, currentUserId: string) => {
  const other = chat.participants.find((p) => p.id !== currentUserId) ?? null;

  return {
    _id: chat.id,
    participant: other
      ? { _id: other.id, name: other.name, email: other.email, avatar: other.avatar }
      : null,
    lastMessage: chat.lastMessage
      ? {
          _id: chat.lastMessage.id,
          text: chat.lastMessage.text,
          sender: chat.lastMessage.senderId,
          createdAt: chat.lastMessage.createdAt,
        }
      : null,
    lastMessageAt: chat.lastMessageAt,
    createdAt: chat.createdAt,
  };
};
