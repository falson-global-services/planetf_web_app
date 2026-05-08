"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { useSliders } from "@/hooks/queries/useSliders";
import { SliderData } from "@/types/auth";
import { SLIDER_BASE_URL } from "@/utils/constants";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const MovingBanner = () => {
  const { data: sliders, isPending } = useSliders();
  const [failedIds, setFailedIds] = useState<Set<number>>(new Set());

  if (isPending) return <BannerSkeleton />;
  if (!sliders?.length) return null;

  return (
    <section className="my-8 lg:my-14">
      <div
        className="relative group w-full rounded-2xl overflow-hidden shadow-lg"
        style={{ "--swiper-pagination-color": "#164e63" } as React.CSSProperties}
      >
        <Swiper
          spaceBetween={0}
          slidesPerView={1}
          centeredSlides
          loop={sliders.length > 1}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true, dynamicBullets: true }}
          navigation={{ prevEl: ".swiper-btn-prev", nextEl: ".swiper-btn-next" }}
          modules={[Autoplay, Pagination, Navigation]}
          className="w-full"
        >
          {sliders.map((slide: SliderData) => (
            <SwiperSlide key={slide.id}>
              <a
                href={slide.action || "#"}
                target={slide.action ? "_blank" : undefined}
                rel="noreferrer"
                className="block relative w-full aspect-[16/7] sm:aspect-[16/6] lg:aspect-[16/5] bg-gradient-to-br from-[#164e63] to-[#279baa]"
              >
                {!failedIds.has(slide.id) && (
                  <Image
                    src={`${SLIDER_BASE_URL}${slide.image}`}
                    alt={slide.name || "Banner"}
                    fill
                    unoptimized
                    className="object-cover"
                    onError={() =>
                      setFailedIds((prev) => new Set(prev).add(slide.id))
                    }
                  />
                )}

                {failedIds.has(slide.id) && (
                  <div className="absolute inset-0 flex items-center justify-center px-6">
                    <p className="text-white font-semibold text-lg text-center drop-shadow">
                      {slide.name}
                    </p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
              </a>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          aria-label="Previous slide"
          className="swiper-btn-prev absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer hover:bg-white"
        >
          <ChevronLeft size={18} className="text-slate-700" />
        </button>

        <button
          aria-label="Next slide"
          className="swiper-btn-next absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer hover:bg-white"
        >
          <ChevronRight size={18} className="text-slate-700" />
        </button>
      </div>
    </section>
  );
};

const BannerSkeleton = () => (
  <section className="my-8 lg:my-14">
    <div className="w-full rounded-2xl overflow-hidden aspect-[16/7] sm:aspect-[16/6] lg:aspect-[16/5] bg-slate-200 animate-pulse" />
  </section>
);

export default MovingBanner;
