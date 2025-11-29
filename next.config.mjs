/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "pub-29b70f1be5c14e7c97b13aa6ac78125f.r2.dev",
      pathname: "/**",
      },
    ],
  }
}

export default nextConfig;
