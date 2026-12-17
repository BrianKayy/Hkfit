export const availabilityLabels = {
  available: "Available",
  unavailable: "Unavailable",
  sold_out: "Sold out",
  limited: "Limited pieces left",
} as const;

export type Availability = keyof typeof availabilityLabels;
