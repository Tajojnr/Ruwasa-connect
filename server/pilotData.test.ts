import { describe, expect, it } from "vitest";
import { createPilotFacilityRequest, filterPilotFacilities, getFacilityHealthSummary, getUnreadAfterRead, isFieldRecordReady, pilotFacilities, validateFacilityRequest } from "../shared/pilotData";

describe("pilot facility registry", () => {
  it("summarises functional state for the pilot facility register", () => {
    expect(getFacilityHealthSummary(pilotFacilities)).toEqual({
      Operational: 1,
      "Needs attention": 2,
      "Under maintenance": 1,
    });
  });

  it("keeps every pilot facility attached to a named pilot LGA", () => {
    expect(new Set(pilotFacilities.map(facility => facility.lga))).toEqual(new Set(["Jere", "Konduga", "Mafa"]));
  });

  it("requires GPS, evidence, and a meaningful field note before verification", () => {
    expect(isFieldRecordReady({ gpsConfirmed: true, evidenceAttached: true, fieldNote: "Controller replaced and flow restored." })).toBe(true);
    expect(isFieldRecordReady({ gpsConfirmed: true, evidenceAttached: false, fieldNote: "Controller replaced and flow restored." })).toBe(false);
    expect(isFieldRecordReady({ gpsConfirmed: true, evidenceAttached: true, fieldNote: "done" })).toBe(false);
  });

  it("validates dedicated facility-request details before triage", () => {
    expect(validateFacilityRequest({ facility: "", support: "Water supply", details: "The borehole has stopped working." }).valid).toBe(false);
    expect(validateFacilityRequest({ facility: "Gongulong Health Post", support: "Water supply", details: "Need urgent support with the non-functional borehole." })).toEqual({ valid: true, message: "Facility request is ready for pilot-LGA triage." });
  });

  it("removes a selected update from the notification unread state", () => {
    const unread = getUnreadAfterRead(new Set(["case-1", "notice-1"]), "case-1");
    expect([...unread]).toEqual(["notice-1"]);
  });

  it("creates a submitted school WASH request that is ready for common triage", () => {
    const record = createPilotFacilityRequest({ id: "RC-260827-999", kind: "School WASH", support: "School water supply", facility: " Gongulong Primary School ", details: "The school borehole has been unavailable since yesterday." });
    expect(record).toMatchObject({
      id: "RC-260827-999",
      category: "School WASH · School water supply",
      location: "Gongulong Primary School",
      status: "Submitted",
      reporter: "School representative",
      assignedTo: "Pilot facility triage",
    });
  });

  it("finds pilot facilities by name, LGA, asset-system context, and health state", () => {
    expect(filterPilotFacilities(pilotFacilities, { query: "market", lga: "All", health: "All" }).map(facility => facility.id)).toEqual(["FAC-MAF-021"]);
    expect(filterPilotFacilities(pilotFacilities, { query: "", lga: "Jere", health: "Needs attention" })).toHaveLength(2);
    expect(filterPilotFacilities(pilotFacilities, { query: "solar", lga: "Mafa", health: "Operational" })).toHaveLength(1);
  });
});
