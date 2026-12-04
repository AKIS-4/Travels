export interface FilterState {
  priceRange: [number, number];
  durations: string[];
  types: string[];
  minRating: string;
}

export const DEFAULT_FILTERS: FilterState = {
  priceRange: [0, 8000],
  durations: [],
  types: [],
  minRating: "0",
};
