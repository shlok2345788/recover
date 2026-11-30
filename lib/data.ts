export type CaseStatus = "In progress" | "Hardship" | "Flagged" | "Paid";
export type CaseChannel = "Field Visit" | "WhatsApp Digital Nudge";

export type BorrowerCase = {
  id: string;
  name: string;
  initials: string;
  amount: number;
  dpd: number;
  city: string;
  area: string;
  risk: number;
  status: CaseStatus;
  channel: CaseChannel;
  history: number;
  promises: number;
  noticeSent: boolean;
  geoVerified: boolean;
  flag?: string;
};

export const initialCases: BorrowerCase[] = [
  {
    id: "RIQ-2048",
    name: "Rajesh Patil",
    initials: "RP",
    amount: 60000,
    dpd: 48,
    city: "Mumbai",
    area: "Andheri East",
    risk: 78,
    status: "In progress",
    channel: "Field Visit",
    history: 16,
    promises: 1,
    noticeSent: true,
    geoVerified: false,
  },
  {
    id: "RIQ-2052",
    name: "Sunita Deshmukh",
    initials: "SD",
    amount: 24500,
    dpd: 22,
    city: "Pune",
    area: "Kothrud",
    risk: 42,
    status: "Hardship",
    channel: "WhatsApp Digital Nudge",
    history: 8,
    promises: 0,
    noticeSent: false,
    geoVerified: false,
    flag: "Medical hardship",
  },
  {
    id: "RIQ-2056",
    name: "Vikram Shinde",
    initials: "VS",
    amount: 85000,
    dpd: 65,
    city: "Thane",
    area: "Ghodbunder Rd",
    risk: 91,
    status: "Flagged",
    channel: "Field Visit",
    history: 21,
    promises: 2,
    noticeSent: true,
    geoVerified: false,
    flag: "Impossible-travel visit",
  },
  {
    id: "RIQ-2061",
    name: "Meera Kulkarni",
    initials: "MK",
    amount: 18200,
    dpd: 12,
    city: "Pune",
    area: "Baner",
    risk: 28,
    status: "In progress",
    channel: "WhatsApp Digital Nudge",
    history: 4,
    promises: 0,
    noticeSent: false,
    geoVerified: false,
  },
  {
    id: "RIQ-2064",
    name: "Amit Jadhav",
    initials: "AJ",
    amount: 32000,
    dpd: 30,
    city: "Mumbai",
    area: "Dadar West",
    risk: 53,
    status: "In progress",
    channel: "WhatsApp Digital Nudge",
    history: 11,
    promises: 1,
    noticeSent: false,
    geoVerified: false,
  },
  {
    id: "RIQ-2070",
    name: "Kavita More",
    initials: "KM",
    amount: 12500,
    dpd: 9,
    city: "Thane",
    area: "Vartak Nagar",
    risk: 19,
    status: "Paid",
    channel: "WhatsApp Digital Nudge",
    history: 2,
    promises: 0,
    noticeSent: false,
    geoVerified: false,
  },
];
