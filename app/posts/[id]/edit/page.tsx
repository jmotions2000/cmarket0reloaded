import db from "@/lib/db";
import getSession from "@/lib/session";
import { notFound, redirect } from "next/navigation";
import EditPostForm from "@/components/edit-post-form";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (isNaN(id)) return notFound();

  const [session, post] = await Promise.all([
    getSession(),
    db.post.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        userId: true,
      },
    }),
  ]);

  if (!post) return notFound();
  if (!session.id || post.userId !== session.id) {
    redirect(`/posts/${id}`);
  }

  return (
    <div className="p-5 text-white">
      <h1 className="text-lg font-semibold mb-5">게시글 수정</h1>
      <EditPostForm
        postId={post.id}
        defaultTitle={post.title}
        defaultDescription={post.description ?? ""}
      />
    </div>
  );
}
