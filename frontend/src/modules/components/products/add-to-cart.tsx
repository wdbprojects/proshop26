"use client";

import { useState } from "react";
import Quantity from "@/modules/components/products/quantity";
import { useAddToCart } from "@/hooks/use-add-to-cart";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Ban, Plus, ShoppingCart } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";
import { routes } from "@/config/routes";

interface AddToCartProps {
  productId: string;
  stock: number;
}

const AddToCart = ({ productId, stock }: AddToCartProps) => {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const addToCart = useAddToCart();

  const outOfStock = stock <= 0;

  /* Derived during render instead of synced via an effect. If stock drops below the raw selected quantity, this clamps it for both display and the mutation - no setState-in-effect, and as a bonus, if stock later recovers the user's original selection reappears instead of being permanently overwritten. */
  const effectiveQuantity = Math.min(quantity, Math.max(stock, 1));

  const buying = addToCart.isPending && addToCart.variables?.silent === true;
  const adding = addToCart.isPending && !buying;

  const handleAddToCart = () => {
    addToCart.mutate({ productId, quantity: effectiveQuantity });
  };

  const handleBuyNow = () => {
    addToCart.mutate(
      { productId: productId, quantity: effectiveQuantity, silent: true },
      { onSuccess: () => router.push(routes.checkout) },
    );
  };

  return (
    <div>
      <div className="mb-0 block">
        <Quantity
          value={quantity}
          onChange={setQuantity}
          max={stock}
          disabled={outOfStock || addToCart.isPending}
        />
      </div>
      <Separator className="my-4" />
      <div className="mt-4 mb-4 flex flex-col gap-2">
        <Button
          size="lg"
          variant="default"
          onClick={handleAddToCart}
          disabled={outOfStock || addToCart.isPending}
        >
          {outOfStock ? (
            <div className="flex items-center justify-center gap-2">
              <Ban className="size-3" aria-hidden />
              <span className="font-bold">Agotado</span>
            </div>
          ) : adding ? (
            <div className="flex items-center justify-center gap-2">
              <Spinner />
              <span>Agregando...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 font-semibold">
              <Plus />
              <span>Agregar al carrito</span>
            </div>
          )}
        </Button>
        <Button
          size="lg"
          variant="accent"
          onClick={handleBuyNow}
          disabled={outOfStock || addToCart.isPending}
        >
          {buying ? (
            <div className="flex items-center justify-center gap-2">
              <Spinner />
              <span>Redireccionando...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <ShoppingCart />
              <span>Comprar ahora</span>
            </div>
          )}
        </Button>
      </div>
    </div>
  );
};

export default AddToCart;
