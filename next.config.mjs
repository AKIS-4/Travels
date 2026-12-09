/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/trains", destination: "/booking?mode=trains", permanent: true },
      { source: "/buses", destination: "/booking?mode=buses", permanent: true },
      { source: "/cabs", destination: "/hire", permanent: true },
      { source: "/backoffice/tickets", destination: "/backoffice/enquiries/tickets", permanent: false },
      { source: "/backoffice/tickets/:path*", destination: "/backoffice/enquiries/tickets/:path*", permanent: false },
      { source: "/backoffice/forex", destination: "/backoffice/enquiries/forex", permanent: false },
      { source: "/backoffice/forex/:path*", destination: "/backoffice/enquiries/forex/:path*", permanent: false },
      { source: "/backoffice/tours", destination: "/backoffice/enquiries/tours", permanent: false },
      { source: "/backoffice/tours/:path*", destination: "/backoffice/enquiries/tours/:path*", permanent: false },
      { source: "/backoffice/leads/rental/:id", destination: "/backoffice/bookings/cabs/:id", permanent: false },
      { source: "/backoffice/enquiries/leads/rental/:id", destination: "/backoffice/bookings/cabs/:id", permanent: false },
      { source: "/backoffice/leads/:path*", destination: "/backoffice/enquiries/leads/:path*", permanent: false },
      { source: "/backoffice/rentals", destination: "/backoffice/bookings/cabs", permanent: false },
      { source: "/backoffice/rentals/:path*", destination: "/backoffice/bookings/cabs/:path*", permanent: false },
      { source: "/backoffice/company-profile", destination: "/backoffice/masters/company-profile", permanent: false },
      { source: "/backoffice/employees", destination: "/backoffice/masters/employees", permanent: false },
      { source: "/backoffice/employees/:path*", destination: "/backoffice/masters/employees/:path*", permanent: false },
      { source: "/backoffice/ledgers", destination: "/backoffice/masters/ledgers", permanent: false },
      { source: "/backoffice/ledgers/:path*", destination: "/backoffice/masters/ledgers/:path*", permanent: false },
      { source: "/backoffice/package-types", destination: "/backoffice/masters/package-types", permanent: false },
      { source: "/backoffice/package-types/:path*", destination: "/backoffice/masters/package-types/:path*", permanent: false },
      { source: "/backoffice/rate-master", destination: "/backoffice/masters/rate-master", permanent: false },
      { source: "/backoffice/rate-master/:path*", destination: "/backoffice/masters/rate-master/:path*", permanent: false },
      { source: "/backoffice/vehicle-register", destination: "/backoffice/masters/vehicles", permanent: false },
      { source: "/backoffice/vehicle-register/:path*", destination: "/backoffice/masters/vehicles/:path*", permanent: false },
      { source: "/backoffice/vehicle-types", destination: "/backoffice/masters/vehicle-types", permanent: false },
      { source: "/backoffice/vehicle-types/:path*", destination: "/backoffice/masters/vehicle-types/:path*", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
