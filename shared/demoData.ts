export const caseStatusOrder = [
  "Submitted",
  "Received",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
] as const;

export type CaseStatus = (typeof caseStatusOrder)[number];
export type CasePriority = "Emergency" | "High" | "Medium" | "Low";

export type CaseRecord = {
  id: string;
  category: string;
  location: string;
  lga: string;
  priority: CasePriority;
  status: CaseStatus;
  reportedAt: string;
  reporter: string;
  description: string;
  assignedTo: string;
  coordinate: { lat: number; lng: number };
  update: string;
};

export type CommunityUpdate = {
  id: string;
  type: "Alert" | "Maintenance" | "Water Supply";
  title: string;
  body: string;
  area: string;
  publishedAt: string;
  urgency: "Immediate" | "Scheduled" | "Information";
};

export const pilotLgas = ["Jere", "Konduga", "Mafa"] as const;

export const reportCategories = [
  { title: "Water point repair", description: "Pump, tapstand, pipe, or solar-system faults", icon: "Wrench" },
  { title: "Water quality concern", description: "Colour, odour, taste, or safety concern", icon: "Droplets" },
  { title: "Water shortage", description: "Reduced availability or prolonged interruption", icon: "Waves" },
  { title: "Sanitation support", description: "Hygiene, sanitation, or handwashing facility support", icon: "HeartHandshake" },
];

export const demoCases: CaseRecord[] = [
  {
    id: "RC-26-0842",
    category: "Water point repair",
    location: "Gongulong Health Post Borehole",
    lga: "Jere",
    priority: "Emergency",
    status: "In Progress",
    reportedAt: "Today, 08:45",
    reporter: "Facility representative",
    description: "The solar borehole pump is not lifting water. The health-post water point has been unavailable since early morning.",
    assignedTo: "Jere Response Team",
    coordinate: { lat: 11.9191, lng: 13.2284 },
    update: "Technician dispatched; replacement controller is being sourced.",
  },
  {
    id: "RC-26-0839",
    category: "Water quality concern",
    location: "Konduga Central Water Point",
    lga: "Konduga",
    priority: "High",
    status: "Under Review",
    reportedAt: "Today, 07:20",
    reporter: "Community representative",
    description: "Residents reported a change in water colour after rainfall. A water-quality verification is required.",
    assignedTo: "Konduga Quality Desk",
    coordinate: { lat: 11.6538, lng: 13.4171 },
    update: "Sample collection request has been logged for the next field visit.",
  },
  {
    id: "RC-26-0835",
    category: "Water point repair",
    location: "Mafa Market Solar Borehole",
    lga: "Mafa",
    priority: "Medium",
    status: "Assigned",
    reportedAt: "Yesterday, 16:10",
    reporter: "Community representative",
    description: "The handpump handle is damaged and the water point is difficult for older residents to use.",
    assignedTo: "Mafa Field Team",
    coordinate: { lat: 11.9244, lng: 13.6022 },
    update: "Repair visit confirmed for tomorrow morning.",
  },
  {
    id: "RC-26-0831",
    category: "Water shortage",
    location: "Dikwa Road Community Tapstand",
    lga: "Jere",
    priority: "Medium",
    status: "Received",
    reportedAt: "Yesterday, 12:35",
    reporter: "Community representative",
    description: "The community tapstand has had reduced flow for two days, causing long queues in the evening.",
    assignedTo: "Jere Triage Queue",
    coordinate: { lat: 11.8676, lng: 13.1794 },
    update: "Triage completed; awaiting allocation to the area field team.",
  },
  {
    id: "RC-26-0824",
    category: "Sanitation support",
    location: "Konduga School WASH Block",
    lga: "Konduga",
    priority: "Low",
    status: "Resolved",
    reportedAt: "21 Aug, 10:40",
    reporter: "School representative",
    description: "Three handwashing stations require replacement taps before the new term begins.",
    assignedTo: "Konduga Community Support",
    coordinate: { lat: 11.6589, lng: 13.4091 },
    update: "Replacement taps fitted and completion evidence received.",
  },
];

export const communityUpdates: CommunityUpdate[] = [
  {
    id: "UPD-01",
    type: "Alert",
    title: "Reduced pressure at Dikwa Road tapstands",
    body: "The Jere response team is investigating lower-than-normal pressure at selected community tapstands. Please conserve stored water while checks are under way.",
    area: "Jere LGA",
    publishedAt: "Today, 09:10",
    urgency: "Immediate",
  },
  {
    id: "UPD-02",
    type: "Maintenance",
    title: "Planned servicing at Konduga solar scheme",
    body: "Preventive servicing is scheduled for the Konduga solar-borehole cluster. Short interruptions may occur between 10:00 and 14:00.",
    area: "Konduga LGA",
    publishedAt: "Tomorrow, 10:00",
    urgency: "Scheduled",
  },
  {
    id: "UPD-03",
    type: "Water Supply",
    title: "Water availability restored at Mafa market point",
    body: "The Mafa Market Solar Borehole has returned to normal operation following generator servicing and a post-repair flow check.",
    area: "Mafa LGA",
    publishedAt: "Yesterday, 17:30",
    urgency: "Information",
  },
];

export const serviceAreas = [
  { name: "Jere pilot service corridor", coverage: 92, facilities: 55, coordination: "Pressure monitoring active" },
  { name: "Konduga pilot cluster", coverage: 89, facilities: 42, coordination: "Planned maintenance" },
  { name: "Mafa pilot service area", coverage: 86, facilities: 31, coordination: "Crew rota in place" },
];

export const performanceWeeks = [
  { label: "Mon", received: 18, resolved: 13 },
  { label: "Tue", received: 24, resolved: 18 },
  { label: "Wed", received: 17, resolved: 19 },
  { label: "Thu", received: 29, resolved: 21 },
  { label: "Fri", received: 22, resolved: 23 },
  { label: "Sat", received: 14, resolved: 16 },
  { label: "Sun", received: 10, resolved: 12 },
];

export const mapPoints = [
  ...demoCases.map(item => ({
    id: item.id,
    title: item.location,
    type: "case" as const,
    priority: item.priority,
    status: item.status,
    position: item.coordinate,
  })),
  {
    id: "FAC-01",
    title: "Jere response hub",
    type: "facility" as const,
    priority: "Low" as CasePriority,
    status: "Operational" as const,
    position: { lat: 11.8854, lng: 13.1963 },
  },
  {
    id: "FAC-02",
    title: "Konduga solar scheme",
    type: "facility" as const,
    priority: "Low" as CasePriority,
    status: "Operational" as const,
    position: { lat: 11.6565, lng: 13.4203 },
  },
  {
    id: "FAC-03",
    title: "Mafa service depot",
    type: "facility" as const,
    priority: "Low" as CasePriority,
    status: "Operational" as const,
    position: { lat: 11.9213, lng: 13.5975 },
  },
];

export function getCaseStatusProgress(status: CaseStatus) {
  return caseStatusOrder.indexOf(status);
}

export function isActiveCase(status: CaseStatus) {
  return status !== "Resolved" && status !== "Closed";
}

export function createTrackingReference(date: Date, sequence: number) {
  const stamp = [date.getUTCFullYear().toString().slice(-2), String(date.getUTCMonth() + 1).padStart(2, "0"), String(date.getUTCDate()).padStart(2, "0")].join("");
  return `RC-${stamp}-${String(sequence).padStart(3, "0")}`;
}

export function escapeCsvValue(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function casesToOperationsCsv(cases: CaseRecord[]) {
  const headers = ["Case reference", "Pilot LGA", "Location", "Category", "Priority", "Workflow status", "Assigned team", "Reported", "Reporter", "Latest update", "Resolution state"];
  const rows = cases.map(caseItem => [
    caseItem.id,
    caseItem.lga,
    caseItem.location,
    caseItem.category,
    caseItem.priority,
    caseItem.status,
    caseItem.assignedTo,
    caseItem.reportedAt,
    caseItem.reporter,
    caseItem.update,
    isActiveCase(caseItem.status) ? `Active — ${caseItem.status}` : "Resolved / closed",
  ].map(escapeCsvValue).join(","));

  return [headers.map(escapeCsvValue).join(","), ...rows].join("\n");
}

export type DemoRole = "Resident" | "Field Team" | "Manager";

export function getRoleNavigation(role: DemoRole) {
  const routes = ["/", "/analytics", "/report", "/requests", "/facility-requests", "/cases", "/field", "/field-checkin", "/facilities", "/updates", "/notifications", "/resources", "/coverage"];
  if (role === "Resident") return routes.filter(route => ["/report", "/requests", "/facility-requests", "/updates", "/notifications", "/resources"].includes(route));
  if (role === "Field Team") return routes.filter(route => ["/", "/analytics", "/cases", "/field", "/field-checkin", "/facilities", "/updates", "/notifications", "/coverage"].includes(route));
  return routes;
}

export function getCsvDownloadPayload(cases: CaseRecord[]) {
  return {
    filename: "ruwasa-connect-pilot-triage-resolution-report.csv",
    contents: casesToOperationsCsv(cases),
    contentType: "text/csv;charset=utf-8",
  } as const;
}
