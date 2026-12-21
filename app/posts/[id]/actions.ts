"use server";

import db from "@/lib/db";
import getSession from "@/lib/session";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

export async function likePost(postId: number) {
  await new Promise((r) => setTimeout(r, 10000));
  const session = await getSession();
  try {
    await db.like.create({
      data: {
        postId,
        userId: session.id!,
      },
    });
    revalidateTag(`like-status-${postId}`, "max");
  } catch {}
}

export async function dislikePost(postId: number) {
  await new Promise((r) => setTimeout(r, 10000));
  try {
    const session = await getSession();
    await db.like.delete({
      where: {
        id: {
          postId,
          userId: session.id!,
        },
      },
    });
    revalidateTag(`like-status-${postId}`, "max");
  } catch {}
}

export async function getComments(postId: number) {
  return db.comment.findMany({
    where: {
      postId,
    },
    include: {
      user: {
        select: {
          username: true,
          avatar: true,
        },
      },
    },
    orderBy: {
      created_at: "asc",
    },
  });
}

export async function createComment(postId: number, payload: string) {
  const trimmed = payload.trim();
  if (!trimmed) {
    return { error: "댓글 내용을 입력해 주세요." };
  }

  const session = await getSession();
  if (!session.id) {
    return { error: "로그인이 필요합니다." };
  }

  // 낙관적 UI 동작 체감용 인위적 지연 (테스트 후 제거 가능)
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const comment = await db.comment.create({
    data: {
      payload: trimmed,
      postId,
      userId: session.id,
    },
    include: {
      user: {
        select: {
          username: true,
          avatar: true,
        },
      },
    },
  });

  revalidatePath(`/posts/${postId}`);
  revalidateTag("post-detail", "max");

  return { comment };
}

// 삭제 수정
async function verifyPostOwner(postId: number) {
  const session = await getSession();
  if (!session.id) return null;

  const post = await db.post.findUnique({
    where: { id: postId },
    select: { userId: true },
  });

  if (!post || post.userId !== session.id) {
    return null;
  }

  return session.id;
}

export async function deletePost(postId: number) {
  const ownerId = await verifyPostOwner(postId);
  if (!ownerId) {
    return { error: "삭제 권한이 없습니다." };
  }

  await db.post.delete({
    where: { id: postId },
  });

  revalidatePath("/life");
  revalidateTag("post-detail", "max");
  redirect("/life");
}

export async function editPost(postId: number, formData: FormData) {
  const ownerId = await verifyPostOwner(postId);
  if (!ownerId) {
    return { error: "수정 권한이 없습니다." };
  }

  const title = formData.get("title")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";

  if (!title) {
    return { error: "제목을 입력해 주세요." };
  }

  await db.post.update({
    where: { id: postId },
    data: {
      title,
      description: description || null,
    },
  });

  revalidatePath("/life");
  revalidatePath(`/posts/${postId}`);
  revalidateTag("post-detail", "max");
  redirect(`/posts/${postId}`);
}
