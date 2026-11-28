/** @type {import('next').NextConfig} */
const nextConfig = {
    // Allow isolated verification while a local dev server uses .next.
    distDir: process.env.NEXT_BUILD_DIR || '.next',
    outputFileTracingIncludes: {"/api/admin/cv/editor":["./lib/fonts/**"],"/api/admin/cv/preview":["./lib/fonts/**"]},
    images: {
    // unoptimized: true,
    domains: ['res.cloudinary.com'],
},
};

export default nextConfig;
