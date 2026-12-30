"use server";

import db from "@/lib/db";
import getSession from "@/lib/session";
import { revalidatePath } from "next/cache";

export async function markAsRead(chatRoomId: string) {
  const session = await getSession();
  if (!session.id) return;

  await db.chatRoomMember.upsert({
    where: {
      chatRoomId_userId: {
        chatRoomId,
        userId: session.id,
      },
    },
    update: {
      lastReadAt: new Date(),
      leftAt: null,
    },
    create: {
      chatRoomId,
      userId: session.id,
      lastReadAt: new Date(),
    },
  });
}

export async function leaveChatRoom(chatRoomId: string) {
  const session = await getSession();
  if (!session.id) return;

  await db.chatRoomMember.upsert({
    where: {
      chatRoomId_userId: {
        chatRoomId,
        userId: session.id,
      },
    },
    update: {
      leftAt: new Date(),
    },
    create: {
      chatRoomId,
      userId: session.id,
      leftAt: new Date(),
    },
  });
  revalidatePath("/chat");
}
