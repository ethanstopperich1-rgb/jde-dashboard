// ============================================================
// JDE Dashboard — Event-centric Demo Data
// ============================================================
// Comprehensive mock data for the eventdash-style dashboard.
// Events, teams, dealerships, members, account executives.
// ============================================================

export interface DemoEvent {
  id: string;
  dealership: string;
  dealershipId: string;
  mailPieces: number;
  team: string;
  teamLeader: string;
  accountExecutive: string;
  status: "Completed" | "In Progress" | "Upcoming" | "Cancelled";
  startDate: string;
  endDate: string;
  sold: number;
  grossProfit: number;
  avgGrossProfit: number;
  closingRatio: number;
  state: string;
  market: string;
}

export interface DemoTeam {
  id: string;
  name: string;
  events: number;
  carsSold: number;
  grossProfit: number;
  avgGrossProfit: number;
  closingRatio: number;
  members: string[];
}

export interface DemoMember {
  id: string;
  name: string;
  team: string;
  role: string;
  events: number;
  carsSold: number;
  grossProfit: number;
  avgGrossProfit: number;
}

export interface DemoAccountExecutive {
  id: string;
  name: string;
  events: number;
  totalSold: number;
  grossProfit: number;
  avgGrossProfit: number;
}

export interface DemoDealership {
  id: string;
  name: string;
  state: string;
  events: number;
  carsSold: number;
  avgCarsSold: number;
  grossProfit: number;
  avgGrossProfit: number;
}

// ── Demo Events ─────────────────────────────────────────────
export const DEMO_EVENTS: DemoEvent[] = [
  {
    id: "EVT-001",
    dealership: "Springfield Auto Mart",
    dealershipId: "DLR-001",
    mailPieces: 45000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-11-14",
    endDate: "2025-11-17",
    sold: 52,
    grossProfit: 312000,
    avgGrossProfit: 6000,
    closingRatio: 15.2,
    state: "IL",
    market: "Springfield, IL",
  },
  {
    id: "EVT-002",
    dealership: "Foss Motor Group",
    dealershipId: "DLR-002",
    mailPieces: 60000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-11-21",
    endDate: "2025-11-24",
    sold: 67,
    grossProfit: 425300,
    avgGrossProfit: 6348,
    closingRatio: 16.8,
    state: "MI",
    market: "Grand Rapids, MI",
  },
  {
    id: "EVT-003",
    dealership: "Goodwin Motor Group",
    dealershipId: "DLR-003",
    mailPieces: 35000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-12-05",
    endDate: "2025-12-08",
    sold: 41,
    grossProfit: 238200,
    avgGrossProfit: 5810,
    closingRatio: 13.7,
    state: "OH",
    market: "Columbus, OH",
  },
  {
    id: "EVT-004",
    dealership: "Michigan City Ford",
    dealershipId: "DLR-004",
    mailPieces: 50000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-12-12",
    endDate: "2025-12-15",
    sold: 58,
    grossProfit: 348000,
    avgGrossProfit: 6000,
    closingRatio: 14.5,
    state: "IN",
    market: "Michigan City, IN",
  },
  {
    id: "EVT-005",
    dealership: "Dallas Honda",
    dealershipId: "DLR-005",
    mailPieces: 55000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2026-01-09",
    endDate: "2026-01-12",
    sold: 73,
    grossProfit: 467200,
    avgGrossProfit: 6400,
    closingRatio: 17.1,
    state: "TX",
    market: "Dallas, TX",
  },
  {
    id: "EVT-006",
    dealership: "Miami Chevrolet",
    dealershipId: "DLR-006",
    mailPieces: 40000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2026-01-16",
    endDate: "2026-01-19",
    sold: 45,
    grossProfit: 261000,
    avgGrossProfit: 5800,
    closingRatio: 13.5,
    state: "FL",
    market: "Miami, FL",
  },
  {
    id: "EVT-007",
    dealership: "Phoenix Ford",
    dealershipId: "DLR-007",
    mailPieces: 48000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2026-01-23",
    endDate: "2026-01-26",
    sold: 61,
    grossProfit: 378200,
    avgGrossProfit: 6200,
    closingRatio: 15.9,
    state: "AZ",
    market: "Phoenix, AZ",
  },
  {
    id: "EVT-008",
    dealership: "Atlanta Nissan",
    dealershipId: "DLR-008",
    mailPieces: 42000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "In Progress",
    startDate: "2026-02-20",
    endDate: "2026-02-23",
    sold: 28,
    grossProfit: 168000,
    avgGrossProfit: 6000,
    closingRatio: 14.0,
    state: "GA",
    market: "Atlanta, GA",
  },
  {
    id: "EVT-009",
    dealership: "Denver Subaru",
    dealershipId: "DLR-009",
    mailPieces: 38000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Upcoming",
    startDate: "2026-03-06",
    endDate: "2026-03-09",
    sold: 0,
    grossProfit: 0,
    avgGrossProfit: 0,
    closingRatio: 0,
    state: "CO",
    market: "Denver, CO",
  },
  {
    id: "EVT-010",
    dealership: "Seattle BMW",
    dealershipId: "DLR-010",
    mailPieces: 52000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Upcoming",
    startDate: "2026-03-13",
    endDate: "2026-03-16",
    sold: 0,
    grossProfit: 0,
    avgGrossProfit: 0,
    closingRatio: 0,
    state: "WA",
    market: "Seattle, WA",
  },
  {
    id: "EVT-011",
    dealership: "Tampa Hyundai",
    dealershipId: "DLR-011",
    mailPieces: 46000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Upcoming",
    startDate: "2026-03-20",
    endDate: "2026-03-23",
    sold: 0,
    grossProfit: 0,
    avgGrossProfit: 0,
    closingRatio: 0,
    state: "FL",
    market: "Tampa, FL",
  },
  {
    id: "EVT-012",
    dealership: "Charlotte Kia",
    dealershipId: "DLR-012",
    mailPieces: 33000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Upcoming",
    startDate: "2026-03-27",
    endDate: "2026-03-30",
    sold: 0,
    grossProfit: 0,
    avgGrossProfit: 0,
    closingRatio: 0,
    state: "NC",
    market: "Charlotte, NC",
  },
  {
    id: "EVT-013",
    dealership: "Las Vegas Lexus",
    dealershipId: "DLR-013",
    mailPieces: 75000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Upcoming",
    startDate: "2026-04-03",
    endDate: "2026-04-06",
    sold: 0,
    grossProfit: 0,
    avgGrossProfit: 0,
    closingRatio: 0,
    state: "NV",
    market: "Las Vegas, NV",
  },
  {
    id: "EVT-014",
    dealership: "Foss Motor Group",
    dealershipId: "DLR-002",
    mailPieces: 58000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-10-10",
    endDate: "2025-10-13",
    sold: 71,
    grossProfit: 448300,
    avgGrossProfit: 6314,
    closingRatio: 16.2,
    state: "MI",
    market: "Grand Rapids, MI",
  },
  {
    id: "EVT-015",
    dealership: "Springfield Auto Mart",
    dealershipId: "DLR-001",
    mailPieces: 42000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-10-17",
    endDate: "2025-10-20",
    sold: 48,
    grossProfit: 278400,
    avgGrossProfit: 5800,
    closingRatio: 14.3,
    state: "IL",
    market: "Springfield, IL",
  },
  {
    id: "EVT-016",
    dealership: "Orlando Toyota",
    dealershipId: "DLR-014",
    mailPieces: 62000,
    team: "Labrecque",
    teamLeader: "Nathan Labrecque",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-10-24",
    endDate: "2025-10-27",
    sold: 79,
    grossProfit: 506800,
    avgGrossProfit: 6415,
    closingRatio: 17.5,
    state: "FL",
    market: "Orlando, FL",
  },
  {
    id: "EVT-017",
    dealership: "Houston Mazda",
    dealershipId: "DLR-015",
    mailPieces: 44000,
    team: "Alberico",
    teamLeader: "Darrell Alberico",
    accountExecutive: "Nathan Labrecque",
    status: "Completed",
    startDate: "2025-11-07",
    endDate: "2025-11-10",
    sold: 54,
    grossProfit: 329400,
    avgGrossProfit: 6100,
    closingRatio: 15.0,
    state: "TX",
    market: "Houston, TX",
  },
];

// ── Demo Teams ──────────────────────────────────────────────
export const DEMO_TEAMS: DemoTeam[] = [
  {
    id: "TEAM-001",
    name: "Labrecque",
    events: 12,
    carsSold: 504,
    grossProfit: 3215800,
    avgGrossProfit: 6381,
    closingRatio: 15.8,
    members: ["Michael Lashley", "Andrew O'dei", "Quintin Nowling", "Jimmy Chiesa", "Frank Freil", "Benjamin Fournier"],
  },
  {
    id: "TEAM-002",
    name: "Alberico",
    events: 5,
    carsSold: 273,
    grossProfit: 1646000,
    avgGrossProfit: 6029,
    closingRatio: 14.8,
    members: ["Darrell Alberico", "Marty Vaughn", "Robert Grove", "HOUSE"],
  },
];

// ── Demo Members ────────────────────────────────────────────
export const DEMO_MEMBERS: DemoMember[] = [
  { id: "MEM-001", name: "HOUSE", team: "Alberico", role: "Closer", events: 17, carsSold: 380, grossProfit: 1753483, avgGrossProfit: 4614 },
  { id: "MEM-002", name: "Michael Lashley", team: "Labrecque", role: "Closer", events: 15, carsSold: 89, grossProfit: 687648, avgGrossProfit: 7770 },
  { id: "MEM-003", name: "Andrew O'dei", team: "Labrecque", role: "Closer", events: 14, carsSold: 71, grossProfit: 508031, avgGrossProfit: 7155 },
  { id: "MEM-004", name: "Marty Vaughn", team: "Alberico", role: "Closer", events: 16, carsSold: 75, grossProfit: 506529, avgGrossProfit: 6799 },
  { id: "MEM-005", name: "Darrell Alberico", team: "Alberico", role: "Team Leader", events: 14, carsSold: 66, grossProfit: 501880, avgGrossProfit: 7662 },
  { id: "MEM-006", name: "Quintin Nowling", team: "Labrecque", role: "Closer", events: 10, carsSold: 62, grossProfit: 427799, avgGrossProfit: 6900 },
  { id: "MEM-007", name: "Jimmy Chiesa", team: "Labrecque", role: "Closer", events: 11, carsSold: 57, grossProfit: 410107, avgGrossProfit: 7195 },
  { id: "MEM-008", name: "Frank Freil", team: "Labrecque", role: "Closer", events: 13, carsSold: 55, grossProfit: 380283, avgGrossProfit: 6978 },
  { id: "MEM-009", name: "Benjamin Fournier", team: "Labrecque", role: "F&I", events: 14, carsSold: 55, grossProfit: 355750, avgGrossProfit: 6527 },
  { id: "MEM-010", name: "Robert Grove", team: "Alberico", role: "Closer", events: 9, carsSold: 51, grossProfit: 353102, avgGrossProfit: 6992 },
  { id: "MEM-011", name: "Nathan Labrecque", team: "Labrecque", role: "Team Leader", events: 17, carsSold: 45, grossProfit: 345600, avgGrossProfit: 7680 },
  { id: "MEM-012", name: "Chris Reynolds", team: "Labrecque", role: "Closer", events: 8, carsSold: 42, grossProfit: 289800, avgGrossProfit: 6900 },
];

// ── Demo Account Executives ─────────────────────────────────
export const DEMO_ACCOUNT_EXECUTIVES: DemoAccountExecutive[] = [
  {
    id: "AE-001",
    name: "Nathan Labrecque",
    events: 17,
    totalSold: 777,
    grossProfit: 4861800,
    avgGrossProfit: 6257,
  },
];

// ── Demo Dealerships ────────────────────────────────────────
export const DEMO_DEALERSHIPS: DemoDealership[] = [
  { id: "DLR-001", name: "Springfield Auto Mart", state: "IL", events: 3, carsSold: 148, avgCarsSold: 49, grossProfit: 868800, avgGrossProfit: 5870 },
  { id: "DLR-002", name: "Foss Motor Group", state: "MI", events: 3, carsSold: 209, avgCarsSold: 70, grossProfit: 1321900, avgGrossProfit: 6325 },
  { id: "DLR-003", name: "Goodwin Motor Group", state: "OH", events: 1, carsSold: 41, avgCarsSold: 41, grossProfit: 238200, avgGrossProfit: 5810 },
  { id: "DLR-004", name: "Michigan City Ford", state: "IN", events: 2, carsSold: 110, avgCarsSold: 55, grossProfit: 660000, avgGrossProfit: 6000 },
  { id: "DLR-005", name: "Dallas Honda", state: "TX", events: 1, carsSold: 73, avgCarsSold: 73, grossProfit: 467200, avgGrossProfit: 6400 },
  { id: "DLR-006", name: "Miami Chevrolet", state: "FL", events: 1, carsSold: 45, avgCarsSold: 45, grossProfit: 261000, avgGrossProfit: 5800 },
  { id: "DLR-007", name: "Phoenix Ford", state: "AZ", events: 1, carsSold: 61, avgCarsSold: 61, grossProfit: 378200, avgGrossProfit: 6200 },
  { id: "DLR-008", name: "Atlanta Nissan", state: "GA", events: 1, carsSold: 28, avgCarsSold: 28, grossProfit: 168000, avgGrossProfit: 6000 },
  { id: "DLR-009", name: "Denver Subaru", state: "CO", events: 1, carsSold: 0, avgCarsSold: 0, grossProfit: 0, avgGrossProfit: 0 },
  { id: "DLR-010", name: "Seattle BMW", state: "WA", events: 1, carsSold: 0, avgCarsSold: 0, grossProfit: 0, avgGrossProfit: 0 },
  { id: "DLR-011", name: "Tampa Hyundai", state: "FL", events: 1, carsSold: 0, avgCarsSold: 0, grossProfit: 0, avgGrossProfit: 0 },
  { id: "DLR-012", name: "Charlotte Kia", state: "NC", events: 1, carsSold: 0, avgCarsSold: 0, grossProfit: 0, avgGrossProfit: 0 },
  { id: "DLR-013", name: "Las Vegas Lexus", state: "NV", events: 1, carsSold: 0, avgCarsSold: 0, grossProfit: 0, avgGrossProfit: 0 },
  { id: "DLR-014", name: "Orlando Toyota", state: "FL", events: 1, carsSold: 79, avgCarsSold: 79, grossProfit: 506800, avgGrossProfit: 6415 },
  { id: "DLR-015", name: "Houston Mazda", state: "TX", events: 1, carsSold: 54, avgCarsSold: 54, grossProfit: 329400, avgGrossProfit: 6100 },
];

// ── Monthly Report Data ─────────────────────────────────────
export const MONTHLY_GROSS_PROFIT = [
  { month: "Oct", value: 1175000 },
  { month: "Nov", value: 919400 },
  { month: "Dec", value: 586200 },
  { month: "Jan", value: 1106400 },
  { month: "Feb", value: 168000 },
];

export const MONTHLY_EVENTS = [
  { month: "Oct", value: 3 },
  { month: "Nov", value: 3 },
  { month: "Dec", value: 2 },
  { month: "Jan", value: 3 },
  { month: "Feb", value: 1 },
];

export const MONTHLY_CARS_SOLD = [
  { month: "Oct", value: 198 },
  { month: "Nov", value: 154 },
  { month: "Dec", value: 99 },
  { month: "Jan", value: 179 },
  { month: "Feb", value: 28 },
];

// ── Helper: compute KPI summaries ───────────────────────────
export function computeEventKPIs(events: DemoEvent[]) {
  const completed = events.filter((e) => e.status === "Completed" || e.status === "In Progress");
  const totalEvents = completed.length;
  const totalMailPieces = events.reduce((sum, e) => sum + e.mailPieces, 0);
  const totalSold = completed.reduce((sum, e) => sum + e.sold, 0);
  const totalGrossProfit = completed.reduce((sum, e) => sum + e.grossProfit, 0);
  const avgGrossProfit = totalSold > 0 ? Math.round(totalGrossProfit / totalSold) : 0;
  const closingRatio = totalMailPieces > 0
    ? parseFloat(((totalSold / (totalMailPieces / 1000)) * 1).toFixed(2))
    : 0;

  return {
    totalEvents,
    totalMailPieces,
    totalSold,
    totalGrossProfit,
    avgGrossProfit,
    closingRatio,
  };
}
