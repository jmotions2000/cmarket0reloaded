import db from "@/lib/db";
import getSession from "@/lib/session";
import { notFound, redirect } from "next/navigation";
// 나중에 만들 클라이언트 폼 컴포넌트 (예시 이름)
import EditProductForm from "@/components/edit-product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. Next.js 15 규칙: params는 Promise이므로 await 후 id 추출
  const { id: rawId } = await params;
  const id = Number(rawId);

  // 숫자가 아니거나 0 이하 같은 비정상 값이면 404 처리
  if (isNaN(id) || id <= 0) {
    return notFound();
  }

  // 2. 수정할 기존 상품 데이터 조회
  const product = await db.product.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      price: true,
      description: true,
      photo: true,
      userId: true,
    },
  });

  // DB에 없는 상품이면 404 처리
  if (!product) {
    return notFound();
  }

  // 3. 로그인 세션 및 작성자(소유자) 권한 체크
  const session = await getSession();
  if (!session.id) {
    // 비로그인이면 로그인 페이지로 보내거나 notFound() 처리
    redirect("/login");
  }

  if (product.userId !== session.id) {
    // 남의 상품 수정 URL을 직접 치고 들어온 경우 차단
    return redirect(`/products/${product.id}`);
  }

  // 4. 권한이 확인된 사용자에게만 기존 데이터를 폼에 전달
  return (
    <div className="p-5">
      <h1 className="text-2xl font-semibold mb-5">상품 수정</h1>
      <EditProductForm product={product} />
      <pre className="text-xs bg-neutral-900 p-4 rounded-md">
        {JSON.stringify(product, null, 2)}
      </pre>
    </div>
  );
}
