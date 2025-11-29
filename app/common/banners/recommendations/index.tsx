import { products } from "@/app/utils/mockProducts"
import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground"
import ProductCard from "@/app/common/cards/productCard"
import { ClientCarousel } from "@/app/common/carousels/clientCarousel";

interface ProductListProps{
  title:string;
}

export default function Recommendations({title}:ProductListProps) {
  return (
    <section className="mt-4">
      {/* Title of the banner */}
      <GreenBackgroundTitle title={title} link="/recommendations" />
      <div className="py-4 px-2">
        {/* Carousel */}
        <ClientCarousel>
          {products.map((product, index) => {
            return (
              <ProductCard
                key={index}
                image={product.image}
                name={product.text}
                priceActual={product.actualPrice}
                priceFrom={product.priceFrom}
                id={product.id}
                category={product.category}
              />
            )
          })}
        </ClientCarousel>
      </div>
      <a href="/recommendations" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </section>
  );
}
