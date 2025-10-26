import ProductCard from "@/app/common/cards/recommendationsCard";
import shoes from "@/public/shoes.png";
import { GreenOutlineTitle } from "@/app/common/titles/greenOutline";

export default function RecommendedForYou() {
  return (
    <section className="mt-16">
      <GreenOutlineTitle title="Recommended for you" link="/recommendations" />
      <div className="grid md:grid-cols-4 grid-cols-2 ">
        <ProductCard
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          link="recommendations/2"
        />
        <ProductCard
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          link="recommendations/3"
        />
        <ProductCard
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
          link="recommendations/4"
        />
        <ProductCard
          name="Nike shoes"
          image={shoes}
          priceActual={2000}
          priceFrom={1599}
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
