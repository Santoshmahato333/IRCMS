/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/companies/:id/financial-data/import-excel',
        destination: '/api/companies/:id/financials/import'
      },
      {
        source: '/api/v1/companies/:id/financial-data/:year',
        destination: '/api/companies/:id/financials/:year'
      },
      {
        source: '/api/v1/companies/:id/financial-data',
        destination: '/api/companies/:id/financials'
      },
      {
        source: '/api/v1/:path*',
        destination: '/api/:path*'
      }
    ];
  }
};

module.exports = nextConfig;