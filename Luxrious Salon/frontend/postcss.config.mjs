// Enables Tailwind CSS. Tailwind is only imported by the admin panel's stylesheet;
// the public website keeps using its original hand-written CSS.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
