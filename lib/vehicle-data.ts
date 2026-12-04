export interface BusResult {
  id: string;
  operator: string;
  service: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  boarding: string;
  dropping: string;
  rating: number;
  seatsLeft: number;
  price: number;
  amenities: string[];
}

export const busResults: BusResult[] = [
  {
    id: "intrcity-smartbus",
    operator: "IntrCity SmartBus",
    service: "Volvo A/C Sleeper (2+1)",
    departureTime: "09:30 PM",
    arrivalTime: "07:15 AM",
    duration: "9h 45m",
    boarding: "Wakad, Pune",
    dropping: "Mapusa, Goa",
    rating: 4.6,
    seatsLeft: 11,
    price: 1299,
    amenities: ["Live tracking", "Charging point", "Blanket"],
  },
  {
    id: "zingbus-plus",
    operator: "zingbus Plus",
    service: "Bharat Benz A/C Sleeper",
    departureTime: "08:45 PM",
    arrivalTime: "06:45 AM",
    duration: "10h",
    boarding: "Baner, Pune",
    dropping: "Panjim, Goa",
    rating: 4.4,
    seatsLeft: 8,
    price: 1149,
    amenities: ["GPS tracking", "Water bottle", "Charging point"],
  },
  {
    id: "paulo-travels",
    operator: "Paulo Travels",
    service: "Volvo Multi-Axle A/C Seater",
    departureTime: "10:15 PM",
    arrivalTime: "07:45 AM",
    duration: "9h 30m",
    boarding: "Katraj, Pune",
    dropping: "Margao, Goa",
    rating: 4.2,
    seatsLeft: 17,
    price: 999,
    amenities: ["Reclining seats", "Reading light", "Emergency support"],
  },
  {
    id: "neeta-tours",
    operator: "Neeta Tours & Travels",
    service: "A/C Sleeper (2+1)",
    departureTime: "07:30 PM",
    arrivalTime: "06:15 AM",
    duration: "10h 45m",
    boarding: "Swargate, Pune",
    dropping: "Panjim, Goa",
    rating: 4.1,
    seatsLeft: 6,
    price: 1090,
    amenities: ["Blanket", "Charging point", "CCTV"],
  },
];

