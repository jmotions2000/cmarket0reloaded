import CloseButton from "@/components/close-button";
import db from "@/lib/db";
import { PhotoIcon } from "@heroicons/react/24/solid";
import { notFound } from "next/navigation";
import Image from "next/image";
import ModalBackdrop from "@/components/modal-backdrop";
import { formatToWon } from "@/lib/utils";

async function getProduct(id: number) {
  const product = await db.product.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      price: true,
      photo: true,
      description: true,
    },
  });
  return product;
}

export default async function Modal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numId = Number(id);
  if (Number.isNaN(numId)) {
    return notFound();
  }
  const product = await getProduct(numId);
  if (!product) {
    return notFound();
  }
  return (
    <ModalBackdrop>
      <CloseButton />
      <div className="max-w-screen-sm w-full rounded-md bg-neutral-800 p-5 text-neutral-100">
        <div className="relative aspect-square bg-neutral-700 text-neutral-200 rounded-md flex justify-center items-center overflow-hidden">
          {product.photo ? (
            <Image
              fill
              loading="eager"
              src={`${product.photo}/public`}
              alt={product.title}
              className="w-full h-full object-cover"
              unoptimized
            />
          ) : (
            <PhotoIcon className="h-28" />
          )}
        </div>
        <div className="mt-4">
          <h2 className="text-xl font-semibold">{product.title}</h2>
          <p className="mt-1 text-neutral-300">{formatToWon(product.price)}원</p>
          {product.description && (
            <p className="mt-3 text-sm text-neutral-400">{product.description}</p>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
}
