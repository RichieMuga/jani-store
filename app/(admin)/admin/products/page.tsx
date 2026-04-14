import { ProductAdminCard } from "@/app/common/cards/adminProductCard";
import FilterProductModal from "@/app/common/modals/filterProductModal";
// import PaginationAdmin from "@/app/common/pagination/paginationAdmin";
import SearchFilterComponent from "@/app/common/search/searchFilter";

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
      { /*<PaginationAdmin /> */}
    </section>
  );
}
