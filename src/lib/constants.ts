import type { CountryCode } from "./types";

export const OFFICERS = [
  "Ahmed Al Rashidi",
  "John Mathew",
  "Ali Hassan",
  "Fatima Noor",
  "Saeed Al Ketbi",
  "Rahul Nair",
  "Mary Joseph",
  "Anoop Raj",
  "Khalid Omar",
  "Priya Menon",
  "Mohammed Ali",
  "Sarah Lee",
  "Daniel Cruz",
  "Aisha Rahman",
];

export const SHIFTS = ["Morning Shift", "Evening Shift", "Night Shift"];

export const DEPARTMENTS = [
  "Administration",
  "HR",
  "Finance",
  "Operations",
  "IT",
  "Maintenance",
  "Management",
];

export const GATES = [
  "Main Gate",
  "Gate 2 — Delivery",
  "Basement Gate",
  "Visitor Gate",
  "VIP Gate",
];

export const COUNTRIES: CountryCode[] = [
  { flag: "🇦🇪", dial: "+971", name: "UAE" },
  { flag: "🇮🇳", dial: "+91", name: "India" },
  { flag: "🇸🇦", dial: "+966", name: "Saudi Arabia" },
  { flag: "🇴🇲", dial: "+968", name: "Oman" },
  { flag: "🇶🇦", dial: "+974", name: "Qatar" },
  { flag: "🇰🇼", dial: "+965", name: "Kuwait" },
  { flag: "🇧🇭", dial: "+973", name: "Bahrain" },
  { flag: "🇬🇧", dial: "+44", name: "United Kingdom" },
  { flag: "🇵🇰", dial: "+92", name: "Pakistan" },
  { flag: "🇪🇬", dial: "+20", name: "Egypt" },
  { flag: "🇵🇭", dial: "+63", name: "Philippines" },
  { flag: "🇯🇴", dial: "+962", name: "Jordan" },
];

export const SEC_FLAGS: Record<string, "blacklist" | "watchlist"> = {
  "0507654321": "blacklist",
  "0556677889": "watchlist",
};

export const DUMMY_EID = {
  name: "Ahmed Al Rashidi",
  eid: "784-1990-3456789-1",
  nationality: "UAE",
  gender: "Male",
  dob: "15 Apr 1990",
  eidExpiry: "2027-12-31",
  employer: "ADNOC Distribution",
  occupation: "Senior Technician",
};

export const DUMMY_PLATES = [
  "DXB-A-12345",
  "ABD-B-54321",
  "SHJ-C-77890",
  "AJM-D-11223",
  "RKT-E-99001",
];

export const GROUP_NAMES = ["Khalid Omar", "Sara Ali", "Imran Sheikh", "Lina Haddad", "Noor Khan"];

export const LS_KEY = "securevisit_visitors";
