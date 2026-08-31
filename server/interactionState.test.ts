import { describe, expect, it } from "vitest";
import { evaluatePhotoPreviewFile, updateAnalyticsInteraction } from "../shared/interactionState";

describe("presentation interaction state", () => {
  it("accepts images and clearly rejects unsupported resident evidence files", () => {
    expect(evaluatePhotoPreviewFile({ name: "broken-tap.jpg", type: "image/jpeg" })).toEqual({ accepted: true, fileName: "broken-tap.jpg" });
    expect(evaluatePhotoPreviewFile({ name: "field-note.pdf", type: "application/pdf" })).toEqual({ accepted: false, message: "Choose an image file for the local preview." });
    expect(evaluatePhotoPreviewFile()).toEqual({ accepted: false, message: "No image was selected." });
  });

  it("keeps selected LGA context while hover tooltips open and close", () => {
    const selected = updateAnalyticsInteraction({ activeLga: "Jere", tooltipLga: null }, { type: "select", lga: "Konduga" });
    expect(selected).toEqual({ activeLga: "Konduga", tooltipLga: "Konduga" });
    const hovered = updateAnalyticsInteraction(selected, { type: "hover", lga: "Mafa" });
    expect(hovered).toEqual({ activeLga: "Konduga", tooltipLga: "Mafa" });
    expect(updateAnalyticsInteraction(hovered, { type: "clear-hover" })).toEqual({ activeLga: "Konduga", tooltipLga: null });
  });
});
