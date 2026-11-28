/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {},
  experimental: { serverActions: { bodySizeLimit: '12mb' } },
};
export default nextConfig;
