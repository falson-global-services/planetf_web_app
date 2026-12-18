"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { useSliders } from "@/hooks/queries/useSliders";
import { SliderData } from "@/types/auth";
import { SLIDER_BASE_URL } from "@/utils/constants";
import "swiper/css";

const MovingBanner = () => {
  const { data: sliders, isPending } = useSliders();
  const [failedIds, setFailedIds] = useState<Set<number>>(new Set());

  if (isPending) return <BannerSkeleton />;
  if (!sliders?.length) return null;

  return (
    <section aria-label="Offers">
      <div className="w-full overflow-hidden rounded-[18px] border border-pf-line lg:rounded-[20px]">
        <Swiper
          slidesPerView={1}
          loop={sliders.length > 1}
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          modules={[Autoplay]}
          className="w-full"
        >
          {sliders.map((slide: SliderData) => (
            <SwiperSlide key={slide.id}>
              <a
                href={slide.action || "#"}
                target={slide.action ? "_blank" : undefined}
                rel="noreferrer"
                className="block relative w-full h-[140px] sm:h-[180px] lg:h-[200px] bg-white"
              >
                {!failedIds.has(slide.id) ? (
                  <Image
                    src={`${SLIDER_BASE_URL}${slide.image}`}
                    alt={slide.name || "Banner"}
                    fill
                    unoptimized
                    className="object-contain"
                    onError={() =>
                      setFailedIds((prev) => new Set(prev).add(slide.id))
                    }
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center px-6 bg-primary">
                    <p className="text-white font-semibold text-base text-center">
                      {slide.name}
                    </p>
                  </div>
                )}
              </a>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

const BannerSkeleton = () => (
  <div className="h-[140px] w-full rounded-[18px] bg-pf-soft motion-safe:animate-pulse sm:h-[180px] lg:h-[200px]" />
);

export default MovingBanner;
