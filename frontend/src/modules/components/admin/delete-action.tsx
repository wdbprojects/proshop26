"use client";

import { useAdminProduct } from "@/hooks/use-admin-product";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";
import { ProductType } from "@/config/type-schemas";

const DeleteAction = ({ product }: { product: ProductType }) => {
  const { modalOpen, setModalOpen, deleteMutation } = useAdminProduct();
  const id = product?.id;

  // check if delete is in progress
  const isDeleting = deleteMutation.isPending;

  const handleDeleteProduct = () => {
    deleteMutation.mutate(
      { productId: id },
      {
        onSuccess: () => {
          setModalOpen(false);
          toast.add({
            type: "info",
            title: `Producto eliminado: ${product.name}`,
          });
        },
        onError: (err) => {
          toast.add({
            type: "error",
            title: `No se pudo eliminar el producto: ${err.message || "Error desconocido"}`,
          });
        },
      },
    );
  };

  return (
    <div className="flex items-center justify-center">
      <AlertDialog open={modalOpen} onOpenChange={setModalOpen}>
        <AlertDialogTrigger
          render={<Button variant="destructive" disabled={isDeleting} />}
        >
          <Trash2 />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Seguro que desea eliminar este producto?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El producto se eliminará de
              forma permanente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex items-center justify-between gap-2">
            <AlertDialogCancel className="flex-1">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="flex-1"
              onClick={handleDeleteProduct}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <div className="flex items-center justify-center gap-2">
                  <Spinner />
                  <span>Eliminando...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Trash2 />
                  <span>Eliminar producto</span>
                </div>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DeleteAction;
