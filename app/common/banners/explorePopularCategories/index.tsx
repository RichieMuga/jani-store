import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground";
import { popularCategories } from "@/app/utils/mockProducts";
import ProductCardNoRating from "@/app/common/cards/productCardNoRating";
import { ClientCarousel } from "@/app/common/carousels/clientCarousel";

export default function Explore() {
  return (
    <section className="mt-16">
      <GreenBackgroundTitle
        title="Explore categories"
        link="/explore"
      />
      <ClientCarousel>
        {popularCategories.map((product) => (
          <ProductCardNoRating
            key={product.id}
            name={product.text}
            image={product.image}
          />
        ))}
      </ClientCarousel>
      <a href="/recommendations" className="ml-8 mt-4 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </section>
  );
}
