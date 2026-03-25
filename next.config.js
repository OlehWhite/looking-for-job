/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow opening dev server from LAN IP without blocked assets (CSS/JS/HMR).
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.0.187"],
};

export default nextConfig;

