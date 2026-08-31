import { describe, expect, it } from "vitest";
import {
  casesToOperationsCsv,
  createTrackingReference,
  demoCases,
  escapeCsvValue,
  getCsvDownloadPayload,
  getCaseStatusProgress,
  getRoleNavigation,
  isActiveCase,
} from "../shared/demoData";

describe("RUWASA CONNECT demo workflow helpers", () => {
  it("creates a concise, visible tracking reference for a submitted report", () => {
    expect(createTrackingReference(new Date("2026-08-27T12:00:00.000Z"), 42)).toBe("RC-260827-042");
  });

  it("orders the case-resolution workflow from submitted through closed", () => {
    expect(getCaseStatusProgress("Submitted")).toBe(0);
    expect(getCaseStatusProgress("In Progress")).toBe(4);
    expect(getCaseStatusProgress("Closed")).toBe(6);
  });

  it("keeps resolved and closed cases out of the active workload", () => {
    expect(isActiveCase("Under Review")).toBe(true);
    expect(isActiveCase("Resolved")).toBe(false);
    expect(isActiveCase("Closed")).toBe(false);
  });

  it("builds a CSV report with triage and resolution fields for managers", () => {
    const report = casesToOperationsCsv(demoCases.slice(0, 1));
    expect(report).toContain("Case reference,Pilot LGA,Location,Category,Priority,Workflow status");
    expect(report).toContain("RC-26-0842,Jere,Gongulong Health Post Borehole");
    expect(report).toContain("Active — In Progress");
  });

  it("escapes comma and quotation characters in CSV values", () => {
    expect(escapeCsvValue('Pump, valve "inspection"')).toBe('"Pump, valve ""inspection"""');
  });

  it("limits the meeting navigation to the role-relevant screens", () => {
    expect(getRoleNavigation("Resident")).toEqual(["/report", "/requests", "/facility-requests", "/updates", "/notifications", "/resources"]);
    expect(getRoleNavigation("Field Team")).toEqual(["/", "/analytics", "/cases", "/field", "/field-checkin", "/facilities", "/updates", "/notifications", "/coverage"]);
    expect(getRoleNavigation("Manager")).toHaveLength(13);
  });

  it("provides the correct filename, type, and body for a manager download", () => {
    const payload = getCsvDownloadPayload(demoCases);
    expect(payload.filename).toBe("ruwasa-connect-pilot-triage-resolution-report.csv");
    expect(payload.contentType).toBe("text/csv;charset=utf-8");
    expect(payload.contents).toContain("Jere");
  });
});
