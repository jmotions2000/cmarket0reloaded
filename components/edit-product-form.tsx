"use client";

import Button from "@/components/button";
import Input from "@/components/input";
import { PhotoIcon } from "@heroicons/react/24/solid";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, ProductType } from "@/app/products/add/schema";
import { getUploadUrl } from "@/app/products/add/actions";
import { editProduct } from "@/app/products/[id]/edit/actions";

interface EditProductFormProps {
  product: {
    id: number;
    title: string;
    price: number;
    description: string;
    photo: string;
  };
}

export default function EditProductForm({ product }: EditProductFormProps) {
  const [preview, setPreview] = useState(product.photo ? `${product.photo}/public` : "");
  const [uploadUrl, setUploadUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: product.title,
      price: product.price,
      description: product.description,
      photo: product.photo,
    },
  });

  const onImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { files },
    } = event;
    if (!files || !files[0]) {
      return;
    }
    const selectedFile = files[0];
    if (!selectedFile.type.startsWith("image/")) {
      alert("이미지 파일만 가능해요");
      event.target.value = "";
      return;
    }
    const MAX_SIZE = 2 * 1024 * 1024;
    if (selectedFile.size > MAX_SIZE) {
      alert("이미지 용량은 2MB 미만이어야 해요");
      event.target.value = "";
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreview(url);
    setFile(selectedFile);

    const { success, result } = await getUploadUrl();
    if (success) {
      const { id, uploadURL } = result;
      setUploadUrl(uploadURL);
      setValue("photo", `https://imagedelivery.net/nds1qKWYTA_THLKvkRW3MQ/${id}`);
    }
  };

  const onSubmit = handleSubmit(async (data: ProductType) => {
    const photoUrl = data.photo || product.photo;

    if (file) {
      const cloudflareForm = new FormData();
      cloudflareForm.append("file", file);
      const response = await fetch(uploadUrl, {
        method: "POST",
        body: cloudflareForm,
      });
      if (response.status !== 200) {
        return;
      }
    }

    const formData = new FormData();
    formData.append("id", String(product.id));
    formData.append("title", data.title);
    formData.append("price", String(data.price));
    formData.append("description", data.description);
    formData.append("photo", photoUrl);

    return editProduct(formData);
  });
  const onValid = async () => {
    await onSubmit();
  };
  return (
    <div>
      <form action={onValid} className="p-5 flex flex-col gap-5">
        <label
          htmlFor="photo"
          className="border-2 aspect-square flex items-center justify-center flex-col text-neutral-300 border-neutral-300 rounded-md border-dashed cursor-pointer bg-cover bg-center"
          style={{
            backgroundImage: preview ? `url(${preview})` : undefined,
          }}>
          {preview === "" ? (
            <>
              <PhotoIcon className="w-20" />
              <div className="text-neutral-400 text-sm">
                사진을 추가해주세요.
                {errors.photo?.message}
              </div>
            </>
          ) : null}
        </label>
        <input
          onChange={onImageChange}
          type="file"
          id="photo"
          name="photo"
          accept="image/*"
          className="hidden"
        />
        <Input
          required
          placeholder="제목"
          {...register("title")}
          type="text"
          errors={[errors.title?.message ?? ""]}
        />
        <Input
          type="number"
          required
          placeholder="가격"
          {...register("price")}
          errors={[errors.price?.message ?? ""]}
        />
        <Input
          type="text"
          required
          placeholder="자세한 설명"
          {...register("description")}
          errors={[errors.description?.message ?? ""]}
        />
        <Button text="수정 완료" />
      </form>
    </div>
  );
}
