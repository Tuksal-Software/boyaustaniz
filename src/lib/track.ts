/**
 * Dönüşüm olaylarını Google Tag Manager dataLayer'ına iletir.
 * GTM kurulu değilse sessizce hiçbir şey yapmaz.
 */
export type TrackEvent =
  | "phone_click"
  | "whatsapp_click"
  | "lead_submit"
  | "calculator_start"
  | "calculator_estimate"
  | "color_whatsapp"
  | "visualizer_photo"
  | "visualizer_select"
  | "visualizer_download"
  | "visualizer_share";

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

export function track(event: TrackEvent, params: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event, ...params });
}
