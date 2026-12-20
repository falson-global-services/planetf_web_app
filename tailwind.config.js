/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./utils/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
        xs: "420px",
      },
    },
    extend: {
      boxShadow: {
        customShadow: "0px 10px 26px -2.5px #00000020",
        customShadow2: "0px 4px 16.3px 0px #0000000D",
        faqShadow: "0px 1px 4px 0px #0000001A"

      },

      backgroundImage: {
        gradientMain: "linear-gradient(90deg, #FFFFFF -11.43%, #375762 100%)",
        gradientSecondary:
          "linear-gradient(1.31deg, #164E63 -487%, #FFFFFF 113.81%)",
        hero: "url('/landing/hero.webp')",
        feature: "url('/featimg.png')",
        auth: "url('/auth.png')",
        love: "url('/love.png')",
      },
      colors: {
        primary: "#164E63",
        // The customer dashboard
        pf: {
          ink: "#10272F",
          muted: "#55686F",
          line: "#E4E9EB",
          canvas: "#F5F7F7",
          soft: "#EEF2F3",
          field: "#C6D1D4",
          good: "#146B45",
          wait: "#8A5A00",
          bad: "#B42318",
          tint: "#E3F0F2",
          deep: "#103E50",
          gold: "#F9D206",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#164E63",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
