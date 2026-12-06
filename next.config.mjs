/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        // Branded share link for the Google Form job application.
        source: "/careers",
        destination: "https://forms.gle/AY97rCYixXZbWdDx8",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
