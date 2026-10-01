/** @type {import('next').NextConfig} */

// Images uploaded through /admin live in Supabase Storage; allow that host for next/image.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
    : null;

const nextConfig = {
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'sanchitpahurkar.s3.us-east-1.amazonaws.com' },
            ...(supabaseHost
                ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' }]
                : []),
        ],
    },
    async headers() {
        return [
            {
                source: '/admin/:path*',
                headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
        ];
    },
};

export default nextConfig;
