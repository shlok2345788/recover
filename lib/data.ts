export type CaseStatus = "In progress" | "Hardship" | "Flagged" | "Paid" | "Restructured" | "Settled (OTS)";
export type CaseChannel = "Field Visit" | "WhatsApp Digital Nudge" | "Restructuring Desk" | "Lok Adalat Track";

export type QuadrantType =
  | "self_cure"            // High Ability, High Willingness
  | "hardship_restructure" // Low Ability, High Willingness
  | "strategic_legal"      // High Ability, Low Willingness
  | "lok_adalat_ots";      // Low Ability, Low Willingness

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
  // Extended Behavioral & Restructuring Attributes
  loanType: string;
  principalOutstanding: number;
  penalInterest: number;
  cibilScore: number;
  willingnessScore: number; // 0 - 100
  abilityScore: number;      // 0 - 100
  quadrant: QuadrantType;
  monthlyIncome: number;
  disposableIncome: number;
  aaConsent: boolean;        // Account Aggregator consent verified
  employmentStatus: string;
  suggestedTenorMonths: number;
  maxHaircutAllowed: number; // percentage (e.g. 35)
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
    loanType: "Personal Loan (Unsecured)",
    principalOutstanding: 52000,
    penalInterest: 8000,
    cibilScore: 642,
    willingnessScore: 68,
    abilityScore: 34,
    quadrant: "hardship_restructure",
    monthlyIncome: 38000,
    disposableIncome: 7500,
    aaConsent: true,
    employmentStatus: "Salaried (Logistics Exec)",
    suggestedTenorMonths: 6,
    maxHaircutAllowed: 25,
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
    loanType: "Micro-Business MSME",
    principalOutstanding: 21500,
    penalInterest: 3000,
    cibilScore: 685,
    willingnessScore: 84,
    abilityScore: 28,
    quadrant: "hardship_restructure",
    monthlyIncome: 26000,
    disposableIncome: 4200,
    aaConsent: true,
    employmentStatus: "Self-Employed (Tailoring)",
    suggestedTenorMonths: 6,
    maxHaircutAllowed: 30,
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
    loanType: "Two-Wheeler & Consumer Loan",
    principalOutstanding: 73000,
    penalInterest: 12000,
    cibilScore: 574,
    willingnessScore: 24,
    abilityScore: 78,
    quadrant: "strategic_legal",
    monthlyIncome: 72000,
    disposableIncome: 31000,
    aaConsent: false,
    employmentStatus: "Civil Contractor",
    suggestedTenorMonths: 3,
    maxHaircutAllowed: 10,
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
    loanType: "Consumer Durable (Electronics)",
    principalOutstanding: 16800,
    penalInterest: 1400,
    cibilScore: 748,
    willingnessScore: 89,
    abilityScore: 82,
    quadrant: "self_cure",
    monthlyIncome: 55000,
    disposableIncome: 24000,
    aaConsent: true,
    employmentStatus: "Salaried (IT Support)",
    suggestedTenorMonths: 3,
    maxHaircutAllowed: 15,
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
    loanType: "Personal Loan (Unsecured)",
    principalOutstanding: 28000,
    penalInterest: 4000,
    cibilScore: 660,
    willingnessScore: 71,
    abilityScore: 62,
    quadrant: "self_cure",
    monthlyIncome: 44000,
    disposableIncome: 14500,
    aaConsent: true,
    employmentStatus: "Salaried (Retail Ops)",
    suggestedTenorMonths: 4,
    maxHaircutAllowed: 20,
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
    loanType: "Micro-Business MSME",
    principalOutstanding: 11500,
    penalInterest: 1000,
    cibilScore: 762,
    willingnessScore: 92,
    abilityScore: 74,
    quadrant: "self_cure",
    monthlyIncome: 32000,
    disposableIncome: 11000,
    aaConsent: true,
    employmentStatus: "Self-Employed (Grocery Store)",
    suggestedTenorMonths: 3,
    maxHaircutAllowed: 15,
  },
  {
    id: "RIQ-2082",
    name: "Ganesh Shinde",
    initials: "GS",
    amount: 112000,
    dpd: 88,
    city: "Nashik",
    area: "Satpur MIDC",
    risk: 94,
    status: "In progress",
    channel: "Lok Adalat Track",
    history: 28,
    promises: 3,
    noticeSent: true,
    geoVerified: true,
    flag: "Extended Default",
    loanType: "MSME Equipment Loan",
    principalOutstanding: 95000,
    penalInterest: 17000,
    cibilScore: 512,
    willingnessScore: 32,
    abilityScore: 21,
    quadrant: "lok_adalat_ots",
    monthlyIncome: 24000,
    disposableIncome: 2200,
    aaConsent: true,
    employmentStatus: "Small Workshop Owner (Cash-flow stress)",
    suggestedTenorMonths: 12,
    maxHaircutAllowed: 35,
  },
];
