"use client"
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useRef } from "react";

export default function Billboard() {
  const plugin = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false })
  );

  return (
    <section className="w-full sm:h-1/12">
      <Carousel
        plugins={[plugin.current]}
        className="w-full"
        opts={{
          loop: true,
        }}
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          <CarouselItem>
            <div className="flex items-center justify-center lg:h-96 sm:h-1/12 w-full">
              <Image 
                src="/shoes.png" 
                alt="shoes" 
                width={1500} 
                height={750}
                className="object-cover"
              />
            </div>
          </CarouselItem>
          <CarouselItem>
            <div className="flex items-center justify-center lg:h-96 sm:h-1/12 w-full">
              <Image 
                src="/shoes.png" 
                alt="shoes" 
                width={1500} 
                height={750}
                className="object-cover"
              />
            </div>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious className="left-4 bg-[#00575D] text-white hover:bg-[#00575D]/90" />
        <CarouselNext className="right-4 bg-[#00575D] text-white hover:bg-[#00575D]/90" />
      </Carousel>
    </section>
  );
}
