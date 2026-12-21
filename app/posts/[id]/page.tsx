import db from "@/lib/db";
import getSession from "@/lib/session";
import { formatToTimeAgo } from "@/lib/utils";
import { EyeIcon } from "@heroicons/react/24/solid";
import { unstable_cache as nextCache } from "next/cache";
import Image from "next/image";
import { notFound } from "next/navigation";
import LikeButton from "@/components/like-button";
import PostComments from "@/components/post-comments";
import { getComments } from "./actions";
import Link from "next/link";
import DeletePostButton from "@/components/delete-post-button";

async function getPost(id: number) {
  try {
    const post = await db.post.update({
      where: {
        id,
      },
      data: {
        views: {
          increment: 1,
        },
      },
      include: {
        user: {
          select: {
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });
    return post;
  } catch {
    return null;
  }
}

const getCachedPost = nextCache(getPost, ["post-detail"], {
  tags: ["post-detail"],
  revalidate: 60,
});

async function getLikeStatus(postId: number, userId: number) {
  const isLiked = await db.like.findUnique({
    where: {
      id: {
        postId,
        userId,
      },
    },
  });
  const likeCount = await db.like.count({
    where: {
      postId,
    },
  });
  return {
    likeCount,
    isLiked: Boolean(isLiked),
  };
}

async function getCachedLikeStatus(postId: number) {
  const session = await getSession();
  const userId = session.id!;
  const cachedOperation = nextCache(getLikeStatus, ["product-like-status"], {
    tags: [`like-status-${postId}`],
  });
  return cachedOperation(postId, userId);
}

async function getCurrentUser() {
  const session = await getSession();
  if (!session.id) return null;
  return db.user.findUnique({
    where: { id: session.id },
    select: { username: true, avatar: true },
  });
}

export default async function PostDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (isNaN(id)) {
    return notFound();
  }
  const post = await getCachedPost(id);
  if (!post) {
    return notFound();
  }

  const [{ likeCount, isLiked }, comments, currentUser] = await Promise.all([
    getCachedLikeStatus(id),
    getComments(id),
    getCurrentUser(),
  ]);
  const session = await getSession();
  const isOwner = Boolean(session.id && session.id === post.userId);

  return (
    <div className="p-5 text-white">
      <div className="flex items-center  justify-between w-full gap-2 mb-2">
        <div className="flex items-center gap-2">
          {Boolean(post.user.avatar) ? (
            <Image
              width={28}
              height={28}
              className="size-7 rounded-full object-cover"
              src={post.user.avatar!}
              alt={post.user.username}
            />
          ) : (
            <div className="size-7 rounded-full bg-neutral-700 flex items-center justify-center text-xs font-semibold">
              {post.user.username.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <span className="text-sm font-semibold">{post.user.username}</span>
            <div className="text-xs">
              <span>{formatToTimeAgo(post.created_at.toString())}</span>
            </div>
          </div>
        </div>
        {isOwner && (
          <div className="flex items-center gap-2">
            <Link
              href={`/posts/${id}/edit`}
              className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-neutral-700">
              수정
            </Link>
            <DeletePostButton postId={id} />
          </div>
        )}
      </div>

      <h2 className="text-lg font-semibold">{post.title}</h2>
      <p className="mb-5">{post.description}</p>
      <div className="flex flex-col gap-5 items-start">
        <div className="flex items-center gap-2 text-neutral-400 text-sm">
          <EyeIcon className="size-5" />
          <span>조회 {post.views}</span>
        </div>
        <LikeButton isLiked={isLiked} likeCount={likeCount} postId={id} />
      </div>

      <PostComments postId={id} initialComments={comments} currentUser={currentUser} />
    </div>
  );
}
