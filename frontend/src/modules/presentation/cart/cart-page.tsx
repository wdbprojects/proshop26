"use client";

import { useCartPage } from "@/hooks/use-cart-page";

import CartSkeleton from "@/modules/components/cart/cart-skeletons";
import EmptyCart from "@/modules/components/cart/empty-cart";
import { ShoppingCartIcon } from "lucide-react";
import CartItems from "@/modules/components/cart/cart-items";
import ErrorCard from "@/components/shared/error-card";

const CartPage = () => {
  const {
    checkout,
    checkoutLoading,
    items,
    cartLoading,
    cartError,
    removeItem,
    setQuantity,
    subTotal,
  } = useCartPage();

  return (
    <div className="block h-full w-full space-y-12 p-4">
      <div>
        <h1 className="text-foreground mb-8 flex items-center gap-2 text-3xl font-semibold">
          <ShoppingCartIcon className="text-primary size-8" />
          <span>Carrito</span>
        </h1>
        {cartLoading ? (
          <CartSkeleton lines={3} />
        ) : cartError ? (
          <div className="flex h-full w-full items-center justify-center">
            <ErrorCard />
          </div>
        ) : items.length <= 0 ? (
          <div className="flex h-full w-full items-center justify-center">
            <EmptyCart />
          </div>
        ) : (
          <CartItems
            items={items}
            setQuantity={setQuantity}
            removeItem={removeItem}
            subTotal={subTotal}
            checkout={checkout}
            checkoutLoading={checkoutLoading}
          />
        )}
      </div>
    </div>
  );
};
export default CartPage;
