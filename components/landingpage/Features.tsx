import React from "react";
import solution from "@/images/solution.gif";
import service from "@/images/service.gif";
import autobuy from "@/images/auto.gif";
import processing from "@/images/processing.gif";
import Image from "next/image";

const featuresData = [
  {
    id: 1,
    title: "Auto Buy",
    description: "Set criteria like price, time, date and product specs.",
    image: autobuy,
  },
  {
    id: 2,
    title: "Enhanced Tracking",
    description: "Provides clear records and easy access to payment history",
    image: processing,
  },
  {
    id: 3,
    title: "User-Friendly Integration",
    description: "Prioritizes simplicity, efficiency, and user enjoyment",
    image: solution,
  },
  {
    id: 4,
    title: "Extensive Service Coverage",
    description: "High service standards are maintained across all locations.",
    image: service,
  },
];

export const Features = () => {
  return (
    <section className="bg-gradientSecondary py-10 lg:py-20 rounded-b-[24px] px-5 lg:px-0 -mt-20 z-10 sticky">
      {/* Section Heading */}
      <h1
        className="text-center text-2xl md:text-4xl font-semibold mb-4"
        data-aos="fade-up"
      >
        Features
      </h1>

      {/* Features Grid */}
      <div className="bg-white rounded-[32px] p-5 grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-[1200px] mx-auto">
        {featuresData.map((feat, index) => (
          <div
            key={feat.id}
            className="bg-[#f2f0ff] bg-feature bg-center bg-cover bg-no-repeat h-[300px] pb-2 rounded-[12px] flex flex-col items-center justify-between"
            data-aos="fade-up"
            data-aos-delay={index * 100} // stagger by 100ms
          >
            <div className="bg-white relative p-1 rounded-lg w-[200px] h-[124px] flex items-center justify-center mt-7">
              <Image
                src={feat.image}
                alt={feat.title}
                layout="fill"
                objectFit="cover"
                unoptimized
              />
            </div>
            <div className="text-center mt-4">
              <h2 className="text-base font-medium mb-2">{feat.title}</h2>
              <p className="text-sm text-[#6C6F89]">{feat.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
