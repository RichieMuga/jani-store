"use client"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

export function ClientCarousel({ children }: { children: React.ReactNode }) {
  const items = Array.isArray(children) ? children : [children];
  
  return (
    <div className="relative">
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {items.map((child, index) => (
            <CarouselItem 
              key={index} 
              className="pl-2 md:pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5 xl:basis-1/6"
            >
              {child}
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 text-white/80 bg-black/40" />
        <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 text-white/80 bg-black/40" />
      </Carousel>
    </div>
  );
}
