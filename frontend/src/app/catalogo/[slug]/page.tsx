import { Metadata } from "next";
import ProductDetailsPage from "@/modules/presentation/products/product-details-page";
import { fetchProductForSeo } from "@/lib/server-api";
import { productJsonLd, productMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params;
  const product = await fetchProductForSeo(slug);
  // unknown product, or the backend didn't answer: generic tags
  if (!product) return { title: "Producto" };
  return productMetadata(product);
};

const ProductDetailsPageMain = async ({ params }: Props) => {
  const { slug } = await params;
  const product = await fetchProductForSeo(slug);

  return (
    <>
      {product && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: productJsonLd(product) }}
        />
      )}
      <ProductDetailsPage slug={slug} />
    </>
  );
};

export default ProductDetailsPageMain;
