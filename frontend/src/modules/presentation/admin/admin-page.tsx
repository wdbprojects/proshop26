"use client";

import { useEffect, useState } from "react";
import { useAdminProduct } from "@/hooks/use-admin-product";
import { useSession } from "@/hooks/use-session";
import { useRouter } from "next/navigation";
import { routes } from "@/config/routes";
import { PackageIcon } from "lucide-react";
import { DataTable } from "@/modules/components/admin/products-table";
import { columns } from "@/modules/components/admin/columns";
import ProductsSkeleton from "@/modules/components/admin/products-skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SearchIcon, XIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import Link from "next/link";

const AdminPage = () => {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput.trim(), 300);
  const { session, isLoading } = useSession();
  const user = session?.user;

  const { products, total, page, setPage, totalPages, productsFetching } =
    useAdminProduct({ search });

  useEffect(() => {
    if (isLoading) return;
    if (!session || user?.role !== "admin") {
      router.push(routes.home);
    }
  }, [session, user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Administración</h2>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PackageIcon className="text-secondary size-8" aria-hidden />
            <div>
              <h1 className="text-foreground text-2xl font-bold">Productos</h1>
              <p className="text-foreground/70 text-sm">
                Administre el catálogo (solo administradores)
              </p>
            </div>
          </div>
          <Button variant="default" disabled={true}>
            Crear producto
          </Button>
        </div>

        <div className="mt-4 border-t py-4">
          <ProductsSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Administración</h2>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <PackageIcon className="text-primary size-8" aria-hidden />
          <div>
            <h1 className="text-foreground text-2xl font-bold">Productos</h1>
            <p className="text-foreground/70 text-sm">
              Administre el catálogo (solo administradores)
            </p>
          </div>
        </div>
        <Link
          href={routes.createProduct}
          className={cn(buttonVariants({ variant: "default", size: "sm" }))}
        >
          Crear producto
        </Link>
      </div>
      <div className="mt-4 space-y-3 border-t py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-1/2" />
            <Input
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                if (page !== 1) setPage(1);
              }}
              placeholder="Buscar por nombre, marca, o slug"
              aria-label="Buscar productos"
              autoComplete="off"
              className="pr-14 pl-8"
            />
            <div className="absolute top-1/2 right-1 flex -translate-y-1/2 items-center gap-1">
              {productsFetching && <Spinner className="size-3.5" />}
              {searchInput && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Borrar búsqueda"
                  onClick={() => {
                    setSearchInput("");
                    if (page !== 1) setPage(1);
                  }}
                >
                  <XIcon />
                </Button>
              )}
            </div>
          </div>
          <p className="text-muted-foreground text-sm">
            {total} {total === 1 ? "producto" : "productos"}
            {search && ` para «${search}»`}
          </p>
        </div>
        <DataTable
          columns={columns}
          data={products}
          pagination={{
            page: page,
            totalPages: totalPages,
            onPageChange: setPage,
          }}
          emptyMessage={
            search
              ? `Ningún producto coincide con «${search}»`
              : "Todavía no hay products"
          }
        />
      </div>
    </div>
  );
};

export default AdminPage;
