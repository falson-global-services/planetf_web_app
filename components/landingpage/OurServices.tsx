import {
  Air2Cash,
  AutoBuyIcon,
  CallIcon,
  DataIcon,
  GradIcon,
  International,
  LightIcon,
  LotMoreIcon,
} from "@/icons/ServicesIcon";
import React from "react";

type Props = {};

const servicesData = [
  {
    id: 1,
    icon: CallIcon,
    title: "Airtime",
    description: "Keep conversations going without worrying about high costs. ",
  },
  {
    id: 2,
    icon: DataIcon,
    title: "Data",
    description: "Enjoy discounted rates on mobile data purchases",
  },
  {
    id: 3,
    icon: Air2Cash,
    title: "Airtime 2 cash",
    description: "solution to turn your airtime into usable money.",
  },
  {
    id: 4,
    icon: LightIcon,
    title: "Electricity",
    description: "Manage and purchase electricity anytime, anywhere",
  },
  {
    id: 5,
    icon: GradIcon,
    title: "Education",
    description: "Purchase WAEC scratch cards, JAMB pins, and more.",
  },
  {
    id: 6,
    icon: International,
    title: "International airtime",
    description: "Purchase airtime from anywhere in the world.",
  },
  {
    id: 7,
    icon: AutoBuyIcon,
    title: "Auto buy",
    description: "Set your data and airtime to buy automatically",
  },
  {
    id: 8,
    icon: LotMoreIcon,
    title: "Lots more",
    description: "Gift vouchers, cable TV, bulk data and more",
  },
];

export const OurServices = (props: Props) => {
  return (
    <section
      id="services"
      className="bg-gradient-to-b from-[#000000] to-[#164E63] text-white py-28 my-5 rounded-tl-[34px] rounded-tr-[34px] lg:rounded-[24px]"
    >
      <div className="text-center mb-8" data-aos="fade-down">
        <h1 className="text-white text-2xl lg:text-4xl lg:mb-4">Our Awesome Services</h1>
        <p className="text-base lg:text-xl text-[#F9F9F9]">Your needs all in one place</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-10 lg:gap-x-8 lg:gap-y-16 max-w-[1200px] mx-auto px-5 lg:px-0">
        {servicesData?.map((ser, index) => {
          const Icon = ser?.icon;
          return (
            <div
              key={ser?.id}
              className="flex flex-col justify-between gap-3 h-[134px]"
              data-aos="fade-up"
              data-aos-delay={index * 100} // Stagger animation
              data-aos-duration="800"
            >
              <Icon />
              <h1 className="text-base font-medium text-[#F4F0FF]">{ser?.title}</h1>
              <p className="text-base text-[#E8E8E8B2]">{ser?.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
