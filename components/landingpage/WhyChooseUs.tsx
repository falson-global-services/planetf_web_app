import Image from "next/image";
import React from "react";

import service from "@/images/realibilty.gif";
import customer from "@/images/customer.gif";
import design from "@/images/design.gif";
import cloud from "@/images/cloud.gif";

type Props = {};

const featuresData = [
  {
    id: 1,
    title: "Recure/Reliability",
    description:
      "Our secure payment gateway and encryption technologies guarantee that your transactions are safe and sound.",
    image: service,
  },
  {
    id: 2,
    title: "24/7 Accessibility",
    description:
      "Utility bills don't follow a 9-to-5 schedule. With PlanetF, customers can make payments anytime, anywhere, ensuring they never miss a due date",
    image: customer,
  },
  {
    id: 3,
    title: "⁠Innovation",
    description:
      "We are constantly exploring new technologies and approaches to improve your experience. ",
    image: design,
  },
  {
    id: 4,
    title: "Convenience",
    description:
      "No more long queues and complex payment processes. You can pay your utility bills anytime, anywhere, and from any device.",
    image: cloud,
  },
];

export const WhyChooseUs = (props: Props) => {
  return (
    <section
      className="border border-[#E8E8E8B2] bg-gradient-to-b from-[#ffffff] to-[#edf1f3] text-[#222222] py-12 lg:py-28 my-5 rounded-[24px]"
    >
      <h1
        className="text-center text-2xl lg:text-4xl mb-6"
        data-aos="fade-down"
      >
        Why choose us!
      </h1>
      <div className="bg-white rounded-[32px] p-5 grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-[1200px] mx-auto">
        {featuresData.map((feat, index) => (
          <div
            key={feat?.id}
            className="bg-[#f2f0ff] bg-feature bg-center bg-cover bg-no-repeat h-[300px] pb-2 rounded-[12px] flex flex-col items-center justify-between"
            data-aos="fade-up"
            data-aos-delay={index * 150}
            data-aos-duration="800"
          >
            <div className="bg-white relative p-1 rounded-lg w-[200px] h-[124px] flex items-center justify-center mt-7">
              <Image
                src={feat?.image}
                alt="solution"
                layout="fill"
                objectFit="cover"
              />
            </div>
            <div className="text-center mt-4">
              <h2 className="text-base font-medium mb-2">{feat?.title}</h2>
              <p className="text-sm text-[#6C6F89]">{feat?.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
