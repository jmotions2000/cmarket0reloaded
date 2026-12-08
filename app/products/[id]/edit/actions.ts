"use server";

import { productEditSchema } from "./schema";
import getSession from "@/lib/session";
import { redirect } from "next/navigation";
import db from "@/lib/db";
import { revalidateTag, revalidatePath } from "next/cache";

export async function editProduct(formData: FormData) {
  const data = {
    id: formData.get("id"),
    photo: formData.get("photo"),
    title: formData.get("title"),
    price: formData.get("price"),
    description: formData.get("description"),
  };

  const result = productEditSchema.safeParse(data);
  if (!result.success) {
    return result.error.flatten();
  }

  const session = await getSession();
  if (!session.id) {
    redirect("/login");
  }
  // 상품 존재하고 , 로그인 유저가 진짜 소유주인지 확인
  const existingProduct = await db.product.findUnique({
    where: { id: result.data.id },
    select: { id: true, userId: true },
  });

  if (!existingProduct || existingProduct.userId !== session.id) {
    return {
      formErrors: ["수정권한이 없습니다."],
      fieldErrors: {},
    };
  }

  const updatedProduct = await db.product.update({
    where: {
      id: result.data.id,
    },
    data: {
      title: result.data.title,
      price: result.data.price,
      description: result.data.description,
      photo: result.data.photo,
    },
    select: {
      id: true,
    },
  });

  revalidateTag("home-products", "max");
  revalidateTag("product-detail", "max");
  revalidateTag("product-title", "max");

  revalidatePath("/home");
  revalidatePath(`/products/${updatedProduct.id}`);

  redirect(`/products/${updatedProduct.id}`);
}
