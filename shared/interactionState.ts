export type PhotoPreviewDecision =
  | { accepted: true; fileName: string }
  | { accepted: false; message: string };

export function evaluatePhotoPreviewFile(file?: { type: string; name: string }): PhotoPreviewDecision {
  if (!file) return { accepted: false, message: "No image was selected." };
  if (!file.type.startsWith("image/")) {
    return { accepted: false, message: "Choose an image file for the local preview." };
  }
  return { accepted: true, fileName: file.name };
}

export type AnalyticsInteractionState<T extends string> = {
  activeLga: T;
  tooltipLga: T | null;
};

export type AnalyticsInteractionEvent<T extends string> =
  | { type: "select" | "hover"; lga: T }
  | { type: "clear-hover" };

export function updateAnalyticsInteraction<T extends string>(
  state: AnalyticsInteractionState<T>,
  event: AnalyticsInteractionEvent<T>,
): AnalyticsInteractionState<T> {
  if (event.type === "select") return { activeLga: event.lga, tooltipLga: event.lga };
  if (event.type === "hover") return { ...state, tooltipLga: event.lga };
  return { ...state, tooltipLga: null };
}
