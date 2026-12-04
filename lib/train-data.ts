export type TrainClassName = "Sleeper" | "3AC" | "2AC" | "1AC";
export type AvailabilityStatus = "Available" | "RAC" | "WL";
export type DeparturePeriod = "Morning" | "Afternoon" | "Evening" | "Night";
export type QuotaName = "General" | "Tatkal" | "Ladies";

export interface TrainClassOption {
  name: TrainClassName;
  status: AvailabilityStatus;
  detail: string;
  price: number;
}

export interface TrainResult {
  id: string;
  name: string;
  number: string;
  days: string;
  departureTime: string;
  departureStation: string;
  departureCode: string;
  arrivalTime: string;
  arrivalStation: string;
  arrivalCode: string;
  duration: string;
  departurePeriod: DeparturePeriod;
  quotas: QuotaName[];
  classes: TrainClassOption[];
}

export const trainResults: TrainResult[] = [
  {
    id: "deccan-queen-12124",
    name: "Deccan Queen",
    number: "12124",
    days: "Runs daily",
    departureTime: "07:15 AM",
    departureStation: "Pune Junction",
    departureCode: "PUNE",
    arrivalTime: "10:25 AM",
    arrivalStation: "Mumbai CSMT",
    arrivalCode: "CSMT",
    duration: "3h 10m",
    departurePeriod: "Morning",
    quotas: ["General", "Tatkal", "Ladies"],
    classes: [
      { name: "3AC", status: "Available", detail: "AVL 42", price: 615 },
      { name: "2AC", status: "Available", detail: "AVL 18", price: 865 },
      { name: "1AC", status: "RAC", detail: "RAC 4", price: 1425 },
    ],
  },
  {
    id: "pragati-express-12126",
    name: "Pragati Express",
    number: "12126",
    days: "Runs daily except Monday",
    departureTime: "07:50 AM",
    departureStation: "Pune Junction",
    departureCode: "PUNE",
    arrivalTime: "11:25 AM",
    arrivalStation: "Mumbai CSMT",
    arrivalCode: "CSMT",
    duration: "3h 35m",
    departurePeriod: "Morning",
    quotas: ["General", "Tatkal"],
    classes: [
      { name: "Sleeper", status: "Available", detail: "AVL 76", price: 245 },
      { name: "3AC", status: "Available", detail: "AVL 31", price: 585 },
      { name: "2AC", status: "RAC", detail: "RAC 7", price: 825 },
    ],
  },
  {
    id: "indrayani-express-22106",
    name: "Indrayani Express",
    number: "22106",
    days: "Runs daily",
    departureTime: "06:35 PM",
    departureStation: "Pune Junction",
    departureCode: "PUNE",
    arrivalTime: "10:00 PM",
    arrivalStation: "Mumbai CSMT",
    arrivalCode: "CSMT",
    duration: "3h 25m",
    departurePeriod: "Evening",
    quotas: ["General", "Tatkal", "Ladies"],
    classes: [
      { name: "Sleeper", status: "RAC", detail: "RAC 12", price: 255 },
      { name: "3AC", status: "Available", detail: "AVL 20", price: 595 },
      { name: "2AC", status: "WL", detail: "WL 5", price: 845 },
    ],
  },
  {
    id: "sinhagad-express-11010",
    name: "Sinhagad Express",
    number: "11010",
    days: "Runs daily",
    departureTime: "06:05 AM",
    departureStation: "Pune Junction",
    departureCode: "PUNE",
    arrivalTime: "09:55 AM",
    arrivalStation: "Mumbai CSMT",
    arrivalCode: "CSMT",
    duration: "3h 50m",
    departurePeriod: "Morning",
    quotas: ["General", "Ladies"],
    classes: [
      { name: "Sleeper", status: "Available", detail: "AVL 95", price: 235 },
      { name: "3AC", status: "Available", detail: "AVL 48", price: 565 },
    ],
  },
  {
    id: "intercity-express-12128",
    name: "Pune–Mumbai Intercity",
    number: "12128",
    days: "Runs daily",
    departureTime: "05:55 PM",
    departureStation: "Pune Junction",
    departureCode: "PUNE",
    arrivalTime: "09:05 PM",
    arrivalStation: "Mumbai CSMT",
    arrivalCode: "CSMT",
    duration: "3h 10m",
    departurePeriod: "Evening",
    quotas: ["General", "Tatkal"],
    classes: [
      { name: "Sleeper", status: "WL", detail: "WL 18", price: 250 },
      { name: "3AC", status: "RAC", detail: "RAC 9", price: 590 },
      { name: "2AC", status: "Available", detail: "AVL 11", price: 835 },
    ],
  },
];
