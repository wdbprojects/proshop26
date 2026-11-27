"use client";

import { useProductDetailsId } from "@/hooks/use-product-details";
import CreateUpdateProductForm from "@/modules/components/admin/create-update-product-form";

const EditProductPage = ({ id }: { id: string }) => {
  const { product } = useProductDetailsId(id);

  return (
    <div className="h-full w-full space-y-4 p-4">
      <h2 className="text-2xl font-medium tracking-tight">Editar Producto</h2>
      <CreateUpdateProductForm product={product ?? undefined} />
    </div>
  );
};

export default EditProductPage;
