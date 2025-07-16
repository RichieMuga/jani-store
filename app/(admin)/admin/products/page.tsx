import { ProductAdminCard } from "@/app/components/cards/adminProductCard";
import FilterProductModal from "@/app/components/modals/filterProductModal";
import PaginationAdmin from "@/app/components/pagination/paginationAdmin";
import SearchFilterComponent from "@/app/components/search/searchFilter";

export default function ProductsAdminPage() {
  {
    /*Testing product card*/
  }
  const product = {
    id: "milk001",
    name: "Sapins milk",
    category: "Groceries",
    size: "Small",
    color: "White",
    capacity: "500 ml",
    price: 60,
    unitsAvailable: 10,
    digital: false,
    whatsInBox: "2 bottles",
    sku: "MLK001",
    imageUrl: "/placeholder.svg?height=200&width=200",
  };
  return (
    <section>
      <div>
        <SearchFilterComponent
          placeholder="Enter product to search..."
          filterModal={<FilterProductModal />}
        />
      </div>
      <ProductAdminCard product={product} />
      <PaginationAdmin />
    </section>
  );
}
