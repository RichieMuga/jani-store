import ProductCard from "@/app/components/cards/productCard";
import shoes from "@/public/shoes.png";
import { GreenOutlineTitle } from "@/app/components/titles/greenOutline";

export default function RecommendedForYou() {
  return (
    <section className="mt-16">
      <GreenOutlineTitle title="Recommended for you" link="/recommendations" />
      <div className="grid sm:grid-cols-2 md:grid-cols-4 ">
        <ProductCard
          key={0}
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          rating={3}
          link="recommendations/2"
        />
        <ProductCard
          key={0}
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          rating={3}
          link="recommendations/3"
        />
        <ProductCard
          key={0}
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          rating={3}
          link="recommendations/4"
        />
        <ProductCard
          key={0}
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          rating={3}
          link="recommendations/5"
        />
      </div>
      <a
        href="/recommendations"
        className="ml-8 mt-4 mb-8 text-green-600 hover:underline cursor-pointer"
      >
        See More
      </a>
    </section>
  );
}
