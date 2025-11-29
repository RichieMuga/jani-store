import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground";
import { popularBrands } from "@/app/utils/mockProducts";
import ProductCardNoRating from "@/app/common/cards/productCardNoRating";
import { ClientCarousel } from "@/app/common/carousels/clientCarousel";

export default function Explore() {
  return (
    <section className="mt-16">
      <GreenBackgroundTitle
        title="Our patners"
        link="/brands"
      />
      <ClientCarousel>
        {popularBrands.map((product) => (
          <ProductCardNoRating
            key={product.id}
            name={product.text}
            image={product.image}
          />
        ))}
      </ClientCarousel>
      <a href="/brands" className="ml-8 mt-4 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </section>
  );
}
