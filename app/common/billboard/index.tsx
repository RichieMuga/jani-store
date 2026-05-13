"use client";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useRef, useEffect, useState } from "react";

interface Banner {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  status: string;
  orderIndex: number;
  startDate: string | null;
  endDate: string | null;
  clickCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

const CACHE_KEY = "billboard_banners";
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

export default function Billboard() {
  const plugin = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false })
  );
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBanners() {
      try {
        // Check sessionStorage cache first
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_TTL) {
            setBanners(data);
            setLoading(false);
            return;
          }
        }

        // Fetch with HTTP cache — browser will cache based on response headers
        const res = await fetch("/api/banners?page=1&limit=10", {
          cache: "force-cache",
        });
        if (!res.ok) throw new Error("Failed to fetch banners");
        const json = await res.json();
        if (json.success) {
          const active = (json.data as Banner[])
            .filter((b) => b.status === "ACTIVE")
            .sort((a, b) => a.orderIndex - b.orderIndex);

          // Store in sessionStorage with timestamp as a fallback cache layer
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data: active, timestamp: Date.now() })
          );
          setBanners(active);
        } else {
          throw new Error("API returned unsuccessful response");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchBanners();
  }, []);

  if (loading) {
    return (
      <section className="w-full">
        <div className="w-full lg:h-96 bg-gray-100 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#00575D]/30 border-t-[#00575D] rounded-full animate-spin" />
        </div>
      </section>
    );
  }

  if (error || banners.length === 0) {
    return null;
  }

  return (
    <section className="w-full sm:h-1/12">
      <Carousel
        plugins={[plugin.current]}
        className="w-full"
        opts={{ loop: true }}
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {banners.map((banner) => {
            const content = (
              <div className="relative flex items-center justify-center lg:h-96 sm:h-1/12 w-full overflow-hidden">
                <Image
                  src={banner.imageUrl}
                  alt={banner.title}
                  width={1500}
                  height={750}
                  className="object-cover w-full h-full"
                  priority
                />
                {banner.description && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent px-6 py-4">
                    <p className="text-white/80 text-sm mt-1 drop-shadow">
                      {banner.description}
                    </p>
                  </div>
                )}
              </div>
            );

            return (
              <CarouselItem key={banner.id}>
                {banner.linkUrl ? (
                  <a
                    href={banner.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full"
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {banners.length > 1 && (
          <>
            <CarouselPrevious className="left-4 bg-[#00575D] text-white hover:bg-[#00575D]/90" />
            <CarouselNext className="right-4 bg-[#00575D] text-white hover:bg-[#00575D]/90" />
          </>
        )}
      </Carousel>
    </section>
  );
}
