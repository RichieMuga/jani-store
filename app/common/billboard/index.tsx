"use client"

import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import Image from 'next/image';

import '@/app/globals.css';

export default function Billboard() {
    return(
        <section className="w-full sm:h-6/12">
            <Swiper
            navigation={true} 
            modules={[Pagination, Navigation, Autoplay]}
            spaceBetween={30}
            className="mySwiper"
            pagination={{
                clickable: true,
            }}
            loop={true}
            style={{
                "--swiper-pagination-color": "#00575D",
                "--swiper-pagination-bullet-inactive-color": "#999999",
                "--swiper-pagination-bullet-inactive-opacity": "1",
                "--swiper-pagination-bullet-horizontal-gap": "6px",
                "--swiper-navigation-size": "32px",
                "--swiper-navigation-color": "#00575D",
            } as React.CSSProperties}
            autoplay={{
            delay: 8000,
            disableOnInteraction: false,
            }}>
                <SwiperSlide>
                    <Image src="/shoes.png" alt='shoes' width={500} height={400}/></SwiperSlide>
                <SwiperSlide><Image src="/shoes.png" alt='shoes' width={1000} height={1000}/></SwiperSlide>
            </Swiper>
        </section>
    )
};
