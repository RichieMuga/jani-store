"use client";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import Image, { StaticImageData } from "next/image";

import { responsiveImages } from "@/app/utils/carouselDimensions";

type ImageCarouselProps = {
  images: StaticImageData[];
};

export default function ImageCarousel({ images }: ImageCarouselProps) {
  return (
    <div className="pb-2 relative">
      <Carousel
        additionalTransfrom={0}
        arrows
        autoPlaySpeed={3000}
        centerMode={false}
        className=""
        containerClass="container"
        dotListClass=""
        draggable
        focusOnSelect={false}
        infinite
        itemClass=""
        keyBoardControl
        minimumTouchDrag={80}
        pauseOnHover
        renderArrowsWhenDisabled={false}
        renderButtonGroupOutside={false}
        renderDotsOutside
        responsive={responsiveImages}
        rewind={false}
        rewindWithAnimation={false}
        rtl={false}
        shouldResetAutoplay
        showDots
        sliderClass=""
        slidesToSlide={1}
        swipeable
      >
        {images.map(function(image: StaticImageData, index: number) {
          return (
            <div className="flex justify-center" key={index}>
              <Image src={image} alt={`Image number ${index}`} />
            </div>
          );
        })}
      </Carousel>
    </div>
  );
}
