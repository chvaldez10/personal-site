/** @type {import('next').NextConfig} */

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "doavub8d2uzrx.cloudfront.net",
        pathname: "/media/images/events/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/photo-*",
      },
      {
        protocol: "https",
        hostname: "dvxqlvpokfujnpdwfuom.supabase.co",
        pathname: "**",
      },
    ],
    dangerouslyAllowSVG: true,
    qualities: [75, 85, 100],
  },
  reactCompiler: true,
};

export default nextConfig;
