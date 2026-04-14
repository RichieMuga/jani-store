"use client";

import { useRouter } from "next/navigation";
import { FiLoader } from "react-icons/fi";
import { useStore } from "@/hooks/use-store";
import { useReferenceData } from "@/hooks/use-reference-data";
import { useProductCreate } from "@/hooks/use-product-create";
import { ProductForm } from "@/app/common/product/seller/product-form";
import { authClient } from "@/lib/frontend/auth-client";

export default function ProductCreatePage() {
  const router = useRouter();

  // Use useSession from authClient instance
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const {
    store,
    loading: storeLoading,
    error: storeError,
    isAuthenticated,
  } = useStore();
  const {
    categories,
    sizes,
    colors,
    loading: refLoading,
    categoryOptions,
    sizeOptions,
    colorOptions,
  } = useReferenceData();

  const product = useProductCreate(store?.id);

  // Wait for session check
  if (sessionPending) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <FiLoader className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <button
            onClick={() => router.push("/seller/auth/sign-in")}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    const result = await product.submit();
    if (result.errors){
      console.log(result)
    }
    if (result.success) {
      router.push(`/seller/products/view/${result.productId}`);
    }
  };

  const handleCancel = () => {
    if (confirm("Cancel? All changes will be lost.")) {
      router.push("/seller/products/create");
    }
  };

  const isLoading =
    storeLoading ||
    refLoading.categories ||
    refLoading.sizes ||
    refLoading.colors;

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between pb-6 border-b border-gray-200 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">New Product</h1>
            {store && (
              <p className="text-sm text-gray-500 mt-1">
                Store: {store.storeName}
              </p>
            )}
          </div>
        </div>

        {storeError && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{storeError}</p>
          </div>
        )}

        {product.error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{product.error}</p>
          </div>
        )}

        <ProductForm
          productName={product.productName}
          setProductName={product.setProductName}
          description={product.description}
          setDescription={product.setDescription}
          price={product.price}
          setPrice={product.setPrice}
          stockQuantity={product.stockQuantity}
          setStockQuantity={product.setStockQuantity}
          SKU={product.SKU}
          setSKU={product.setSKU}
          isDigital={product.isDigital}
          setIsDigital={product.setIsDigital}
          lowStockThreshold={product.lowStockThreshold}
          setLowStockThreshold={product.setLowStockThreshold}
          categoryId={product.categoryId}
          setCategoryId={product.setCategoryId}
          categoryOptions={categoryOptions}
          loadingCategories={refLoading.categories}
          images={product.images}
          coverImageIndex={product.coverImageIndex}
          setCoverImageIndex={product.setCoverImageIndex}
          addImages={product.addImages}
          removeImage={product.removeImage}
          updateCaption={product.updateCaption}
          colors={colors}
          selectedColors={product.selectedColors}
          colorOptions={colorOptions}
          loadingColors={refLoading.colors}
          addColor={product.addColor}
          removeColor={product.removeColor}
          updateColorUnits={product.updateColorUnits}
          sizes={sizes}
          selectedSizes={product.selectedSizes}
          sizeOptions={sizeOptions}
          loadingSizes={refLoading.sizes}
          addSize={product.addSize}
          removeSize={product.removeSize}
          updateSizeUnits={product.updateSizeUnits}
          features={product.features}
          addFeature={product.addFeature}
          removeFeature={product.removeFeature}
          submitting={product.submitting}
          errors={{}}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </main>
    </div>
  );
}
