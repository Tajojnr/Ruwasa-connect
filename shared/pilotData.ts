import type { CaseRecord } from "./demoData";

export type FacilityHealth = "Operational" | "Needs attention" | "Under maintenance";

export type PilotFacility = {
  id: string;
  name: string;
  lga: "Jere" | "Konduga" | "Mafa";
  type: string;
  health: FacilityHealth;
  lastService: string;
  nextAction: string;
  waterSource: string;
  beneficiaryGroup: string;
  history: string[];
};

export type FieldTask = {
  id: string;
  facility: string;
  lga: "Jere" | "Konduga" | "Mafa";
  action: string;
  priority: "Emergency" | "High" | "Medium";
  window: string;
  evidence: "Required" | "Uploaded";
  note: string;
};

export const pilotFacilities: PilotFacility[] = [
  {
    id: "FAC-JER-014",
    name: "Gongulong Health Post Borehole",
    lga: "Jere",
    type: "Solar borehole",
    health: "Needs attention",
    lastService: "16 Aug 2026",
    nextAction: "Replace controller and verify yield",
    waterSource: "Solar pump · elevated tank",
    beneficiaryGroup: "Health post and surrounding community",
    history: ["Controller fault logged", "Technician dispatched", "Replacement controller sourcing"],
  },
  {
    id: "FAC-KON-008",
    name: "Konduga Central Water Point",
    lga: "Konduga",
    type: "Motorised borehole",
    health: "Under maintenance",
    lastService: "19 Aug 2026",
    nextAction: "Conduct planned water-quality sampling",
    waterSource: "Submersible pump · standpipe network",
    beneficiaryGroup: "Central market and surrounding households",
    history: ["Rainfall concern received", "Sampling task raised", "Preventive service scheduled"],
  },
  {
    id: "FAC-MAF-021",
    name: "Mafa Market Solar Borehole",
    lga: "Mafa",
    type: "Solar borehole",
    health: "Operational",
    lastService: "22 Aug 2026",
    nextAction: "Routine field check in 21 days",
    waterSource: "Solar array · storage tank",
    beneficiaryGroup: "Market traders and nearby households",
    history: ["Generator servicing complete", "Post-repair flow check passed", "Facility reopened"],
  },
  {
    id: "FAC-JER-029",
    name: "Dikwa Road Community Tapstand",
    lga: "Jere",
    type: "Community tapstand",
    health: "Needs attention",
    lastService: "08 Aug 2026",
    nextAction: "Inspect distribution pressure and valve condition",
    waterSource: "Borehole-fed distribution line",
    beneficiaryGroup: "Dikwa Road settlement",
    history: ["Low pressure reported", "Triage complete", "Crew allocation pending"],
  },
];

export const fieldTasks: FieldTask[] = [
  { id: "FT-201", facility: "Gongulong Health Post Borehole", lga: "Jere", action: "Inspect controller and restore lift", priority: "Emergency", window: "Today · 12:00–15:00", evidence: "Required", note: "Confirm output flow and attach completion photos." },
  { id: "FT-202", facility: "Konduga Central Water Point", lga: "Konduga", action: "Collect water-quality sample", priority: "High", window: "Tomorrow · 09:00–11:00", evidence: "Required", note: "Record sample point, field note, and GPS confirmation." },
  { id: "FT-203", facility: "Mafa Market Solar Borehole", lga: "Mafa", action: "Verify repair completion", priority: "Medium", window: "Tomorrow · 14:00–16:00", evidence: "Uploaded", note: "Review crew note and confirm facility status with community contact." },
];

export const hygieneResources = [
  { title: "Safe household water storage", type: "Visual guide", duration: "4 min read", audience: "Community members", accent: "Water safety" },
  { title: "Handwashing station checklist", type: "Field checklist", duration: "6 steps", audience: "Schools & health facilities", accent: "Hygiene practice" },
  { title: "Reporting a damaged water point", type: "Audio guidance", duration: "2 min listen", audience: "Community members", accent: "Service access" },
];

export function getFacilityHealthSummary(facilities: PilotFacility[]) {
  return facilities.reduce<Record<FacilityHealth, number>>((summary, facility) => {
    summary[facility.health] += 1;
    return summary;
  }, { Operational: 0, "Needs attention": 0, "Under maintenance": 0 });
}

export function isFieldRecordReady(input: { gpsConfirmed: boolean; evidenceAttached: boolean; fieldNote: string }) {
  return input.gpsConfirmed && input.evidenceAttached && input.fieldNote.trim().length >= 8;
}

export function validateFacilityRequest(input: { facility: string; support: string; details: string }) {
  if (!input.facility.trim()) return { valid: false, message: "Add the facility name before submitting." } as const;
  if (!input.support.trim()) return { valid: false, message: "Choose the type of WASH support needed." } as const;
  if (input.details.trim().length < 12) return { valid: false, message: "Add a short description of the facility need." } as const;
  return { valid: true, message: "Facility request is ready for pilot-LGA triage." } as const;
}

export function getUnreadAfterRead(current: ReadonlySet<string>, readId: string) {
  const next = new Set(current);
  next.delete(readId);
  return next;
}

export function createPilotFacilityRequest(input: {
  id: string;
  kind: "School WASH" | "Health facility WASH";
  support: string;
  facility: string;
  details: string;
}): CaseRecord {
  return {
    id: input.id,
    category: `${input.kind} · ${input.support}`,
    location: input.facility.trim(),
    lga: "Jere",
    priority: "High",
    status: "Submitted",
    reportedAt: "Just now",
    reporter: input.kind === "School WASH" ? "School representative" : "Health facility representative",
    description: input.details.trim(),
    assignedTo: "Pilot facility triage",
    coordinate: { lat: 11.8854, lng: 13.1963 },
    update: "Facility request received and ready for screening.",
  };
}

export function filterPilotFacilities(
  facilities: PilotFacility[],
  filters: { query: string; lga: "All" | PilotFacility["lga"]; health: "All" | FacilityHealth },
) {
  const search = filters.query.trim().toLowerCase();
  return facilities.filter(facility => {
    const searchable = [facility.id, facility.name, facility.lga, facility.type, facility.waterSource].join(" ").toLowerCase();
    return (filters.lga === "All" || facility.lga === filters.lga) &&
      (filters.health === "All" || facility.health === filters.health) &&
      (!search || searchable.includes(search));
  });
}
