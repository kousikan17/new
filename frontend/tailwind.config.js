/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Background / surface scale for the "Deep Navy" theme.
        // 950 = deepest sections (hero/footer), 900 = page background,
        // 800 = card surface, 700 = elevated surface (hover/modals).
        ink: {
          950: "#0B1120",
          900: "#0F172A",
          800: "#111827",
          700: "#172033",
          600: "#1E293B",
        },
        // Kept as a text-oriented fallback scale so any un-migrated
        // "text-navy-*" class still renders sensibly on a dark background
        // (900 ≈ primary text, 500 ≈ secondary text, matching the spec).
        // Never used for backgrounds — those use `ink` explicitly.
        navy: {
          50: "#1E293B",
          100: "#233047",
          200: "#334155",
          300: "#475569",
          400: "#64748B",
          500: "#94A3B8",
          600: "#CBD5E1",
          700: "#E2E8F0",
          800: "#F1F5F9",
          900: "#F8FAFC",
          950: "#FFFFFF",
        },
        // Primary "Electric Blue" accent (was "royal") — kept as the same
        // key so every existing royal-* usage (links, active states, focus
        // rings, icons) automatically becomes the new brand blue.
        royal: {
          300: "#A8B9F3",
          400: "#6C89E5",
          500: "#3E63DD",
          600: "#2F4EC0",
          700: "#28409C",
        },
        electric: {
          300: "#A8B9F3",
          400: "#6C89E5",
          500: "#3E63DD",
          600: "#2F4EC0",
          700: "#28409C",
        },
        // Sparing cyan/mint accent (was "gold") — kept as the same key so
        // every existing gold-* badge/eyebrow/highlight usage automatically
        // becomes the new cyan accent. Primary CTA buttons are decoupled
        // from this token in index.css (they use electric blue instead).
        gold: {
          300: "#67E8F9",
          400: "#22D3EE",
          500: "#10B3D6",
          600: "#0E90AF",
        },
        mint: {
          300: "#6EE7B7",
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
        cyprus: {
          400: "#0B5A54", // Muted teal
          500: "#004741", // Primary dark teal
          600: "#003A35", // Darker
        },
        sand: {
          400: "#D8D4C8",
          500: "#F0EDE4",
          600: "#F5F3EC",
        },
        paper: {
          500: "#F5F3EC",
        },
        spider: {
          red: "#E10600",
          "red-dark": "#8B0000",
          blue: "#0057B8",
          "blue-bright": "#00A8FF",
          black: "#050505",
          navy: "#07111F",
          "dark-blue": "#0B1B33",
          white: "#FFFFFF",
          "light-gray": "#D7E3F4",
          muted: "#AFC4DD",
        }
      },
      fontFamily: {
        display: ["'Oswald'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(0, 0, 0, 0.35)",
        "card-hover": "0 16px 40px -10px rgba(0, 0, 0, 0.5)",
        glow: "0 0 0 1px rgba(62,99,221,0.4), 0 8px 24px -6px rgba(62,99,221,0.35)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(600px circle at var(--x, 50%) var(--y, 0%), rgba(62,99,221,0.18), transparent 60%)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
    },
  },
  plugins: [],
};
