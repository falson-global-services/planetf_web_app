import Image from "next/image";
import React from "react";

type Testimonial = {
  name: string;
  avatar?: string;
  initials?: string;
  rating: number;
  comment: string;
};

const testimonials: Testimonial[] = [
  {
    name: "Anwuli Happy Onyemari",
    avatar: "https://i.pravatar.cc/100?u=anwuli",
    rating: 5,
    comment:
      "This is a very good App. Easy to use and you can generate transaction receipt even after so many days. Nice one!!!",
  },
  {
    name: "Amoo John",
    // avatar: "https://i.pravatar.cc/100?u=amoo",
     initials: "A",
    rating: 5,
    comment: `As a reseller, this App is really helping my finances. Accurate, swift and trustworthy. What an App for passive income! I have no regret since I started using it, I will recommend without any iota of doubt 💯. Keep soaring my amiable PLANETF 🚀🚀🚀`,
  },
  {
    name: "Favour Ajose",
    // avatar: "https://i.pravatar.cc/100?u=favour",
     initials: "F",
    rating: 5,
    comment: `Planet F is an amazing app. You get to pay your bills swiftly and at cheaper prices.`,
  },
  {
    name: "IBIRONKE JOHNSON",
    // avatar: "https://i.pravatar.cc/100?u=ibironke",
     initials: "I",
    rating: 5,
    comment: `The app is very good, easy to you and trusted for Bill payments. it's the best platform for buying your data at ease no stress at all`,
  },
  {
    name: "Stella Damola",
    // avatar: "https://i.pravatar.cc/100?u=stella",
     initials: "S",
    rating: 5,
    comment: `It has been a smooth experience for me, fast and effective`,
  },
  {
    name: "Emma4to Godwin",
    initials: "E",
    rating: 5,
    comment: `Very awesome App 💯% fast and reliable, their customer service are top notch and their plans are so cheap compare to other platforms. I can gladly recommend planetF cos it’s 💯% tested and trusted. ⭐⭐⭐⭐⭐`,
  },
];

export const WallofLove = () => {
  return (
    <section className="bg-[#F7F7F7] py-10 lg:py-24 my-10">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <div className="mb-10">
          <div className="text-sm font-medium text-gray-500">
            💬 Wall of love
          </div>
          <h2 className="text-4xl text-[#1F2937] mt-2 mb-1">Built to impress</h2>
          <p className="text-[#4B5563] text-base">what our customers say.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-14">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="border border-[#E5E7EB99] rounded-xl px-5 py-12 text-left space-y-4 hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                {t.avatar ? (
                  <Image
                    src={t.avatar}
                    alt={t.name}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold">
                    {t.initials}
                  </div>
                )}
                <div>
                  <h4 className="font-semibold text-sm">{t.name}</h4>
                  <div className="flex text-yellow-400 text-sm">
                    {"★".repeat(t.rating)}
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-700">{t.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
