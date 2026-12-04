"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Calendar, Users, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const popularSearches = ["Goa", "Manali", "Kerala", "Kashmir", "Rajasthan", "Dubai"];

export interface SearchValues {
  destination: string;
  checkin: string;
  checkout: string;
  travelers: string;
}

interface SearchWidgetProps {
  onSearch?: (values: SearchValues) => void;
}

interface FieldProps {
  icon: React.ReactNode;
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}

function SearchField({ icon, label, htmlFor, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1 min-w-0", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
      >
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

export default function SearchWidget({ onSearch }: SearchWidgetProps) {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [travelers, setTravelers] = useState("2 Adults");

  function handleSearch() {
    const values = { destination, checkin, checkout, travelers };
    if (onSearch) {
      onSearch(values);
      return;
    }
    router.push("/tours");
  }

  function handleQuickSearch(tag: string) {
    setDestination(tag);
    if (onSearch) {
      onSearch({ destination: tag, checkin, checkout, travelers });
      return;
    }
    router.push("/tours");
  }

  return (
    <div className="bg-white shadow-2xl rounded-2xl p-5 md:p-6">
      {/* Tabs */}
      <div className="flex gap-1 mb-5 border-b border-slate-100 pb-4">
        {["Tours & Packages", "Day Trips", "Luxury Escapes"].map((tab, i) => (
          <button
            key={tab}
            className={cn(
              "text-sm font-medium px-3 py-1.5 rounded-md transition-colors",
              i === 0
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Fields grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-slate-100">
        {/* Destination */}
        <div className="lg:pr-5">
          <SearchField
            icon={<MapPin size={12} />}
            label="Destination"
            htmlFor="destination"
          >
            <input
              id="destination"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Where do you want to go?"
              className="w-full text-slate-900 placeholder-slate-400 text-sm bg-transparent outline-none focus:ring-0 font-medium"
              aria-label="Enter your destination"
            />
            {destination === "" && (
              <p className="text-xs text-slate-400 mt-0.5">
                Search cities, regions, landmarks
              </p>
            )}
          </SearchField>
        </div>

        {/* Check-in */}
        <div className="lg:px-5">
          <SearchField
            icon={<Calendar size={12} />}
            label="Check-In"
            htmlFor="checkin"
          >
            <input
              id="checkin"
              type="date"
              value={checkin}
              onChange={(e) => setCheckin(e.target.value)}
              className="w-full text-slate-900 text-sm bg-transparent outline-none focus:ring-0 font-medium [color-scheme:light] cursor-pointer"
              aria-label="Select check-in or start date"
            />
            {checkin === "" && (
              <p className="text-xs text-slate-400 mt-0.5">Add start date</p>
            )}
          </SearchField>
        </div>

        {/* Check-out */}
        <div className="lg:px-5">
          <SearchField
            icon={<Calendar size={12} />}
            label="Check-Out"
            htmlFor="checkout"
          >
            <input
              id="checkout"
              type="date"
              value={checkout}
              onChange={(e) => setCheckout(e.target.value)}
              className="w-full text-slate-900 text-sm bg-transparent outline-none focus:ring-0 font-medium [color-scheme:light] cursor-pointer"
              aria-label="Select check-out or end date"
            />
            {checkout === "" && (
              <p className="text-xs text-slate-400 mt-0.5">Add end date</p>
            )}
          </SearchField>
        </div>

        {/* Travelers + CTA */}
        <div className="lg:pl-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:gap-2">
          <div className="flex-1">
            <SearchField
              icon={<Users size={12} />}
              label="Travelers"
              htmlFor="travelers"
            >
              <select
                id="travelers"
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
                className="w-full text-slate-900 text-sm bg-transparent outline-none focus:ring-0 font-medium cursor-pointer appearance-none"
                aria-label="Select number of travelers"
              >
                <option>1 Adult</option>
                <option>2 Adults</option>
                <option>2 Adults, 1 Child</option>
                <option>2 Adults, 2 Children</option>
                <option>Group (6+)</option>
              </select>
            </SearchField>
          </div>

          <Button
            size="lg"
            onClick={handleSearch}
            className="w-full lg:w-full h-11 rounded-xl font-semibold tracking-wide text-sm gap-2 mt-auto"
            aria-label="Search for tours"
          >
            <Search size={16} />
            Search Tours
          </Button>
        </div>
      </div>

      {/* Quick searches */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2 items-center">
        <span className="text-xs text-slate-400 font-medium mr-1">Popular:</span>
        {popularSearches.map((tag) => (
          <button
            key={tag}
            onClick={() => handleQuickSearch(tag)}
            className="text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md transition-colors"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
