import { products } from "@/app/utils/mockProducts"
import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground"
import ProductCard from "@/app/common/cards/productCard"
import { ClientCarousel } from "@/app/common/carousels/clientCarousel"

export default function TopDeals() {
  return (
    <>
      {/* Title of the banner */}
      <GreenBackgroundTitle title="Top deals today" link="/topDeals" />

      <div className="py-4 px-2">
        {/* Carousel */}
        <ClientCarousel>
          {products.map((product, index) => (
            <div key={index} className="min-w-0">
              <ProductCard
                image={product.image}
                name={product.text}
                priceActual={product.actualPrice}
                priceFrom={product.priceFrom}
                id={product.id}
                category={product.category}
              />
            </div>
          ))}
        </ClientCarousel>
      </div>

      <a href="/topDeals" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </>
  );
}
