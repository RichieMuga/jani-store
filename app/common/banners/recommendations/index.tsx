import { GreenBackgroundTitle } from "@/app/common/titles/greenBackground"
// import ProductCard from "@/app/common/cards/productCard"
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
          Comming Soon
        </ClientCarousel>
      </div>
      <a href="/recommendations" className="ml-8 mb-8 text-green-600 hover:underline cursor-pointer">
        See More
      </a>
    </section>
  );
}
