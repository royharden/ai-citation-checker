import type { Fact, Report } from "./briefing.ts";

const scope = { subject: "Juniper Line", period: "May 2026" };
export const proposals: Fact[] = [
  { ...scope, metric: "Service restored", value: 14, unit: "stations" },
  { ...scope, metric: "Average delay", value: 8, unit: "minutes" },
  { ...scope, metric: "Inspections", value: 32, unit: "visits" },
  { ...scope, metric: "Overtime", value: 72, unit: "hours" },
  { ...scope, metric: "Cancellations", value: 2, unit: "trips" }
];

export const library: Report[] = [
  { ...scope, id: "B-01", publisher: "Transit Office", channel: "bulletin", metric: "Service restored", value: 14, unit: "stations" },
  { ...scope, id: "F-18", publisher: "Station Survey", channel: "field", metric: "Service restored", value: 14, unit: "stations" },
  { ...scope, id: "B-02", publisher: "Transit Office", channel: "bulletin", metric: "Average delay", value: 8, unit: "minutes" },
  { ...scope, id: "F-21", publisher: "Rider Panel", channel: "field", metric: "Average delay", value: 11, unit: "minutes" },
  { ...scope, id: "F-22", publisher: "Station Survey", channel: "field", metric: "Inspections", value: 29, unit: "visits" },
  { ...scope, id: "B-03", publisher: "Transit Office", channel: "bulletin", metric: "Cancellations", value: 2, unit: "trips" },
  { ...scope, id: "B-00", publisher: "Transit Office", channel: "bulletin", metric: "Overtime", value: 72, unit: "hours", period: "April 2026" }
];
