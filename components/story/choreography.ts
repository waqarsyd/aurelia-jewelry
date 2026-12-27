export const chapters = [
  { id: "prologue", name: "Prologue", status: "Assembled", start: 0, jump: 0 },
  { id: "deconstruction", name: "Deconstruction", status: "Disassembling", start: .2, jump: .37 },
  { id: "precision", name: "Precision", status: "Exploded view", start: .5, jump: .62 },
  { id: "reassembly", name: "Reassembly", status: "Reassembling", start: .75, jump: .83 },
  { id: "atelier", name: "The Atelier", status: "Interactive view", start: .95, jump: 1 },
] as const;

export const partNames = [
  "CenterDiamond", "Prongs", "BasketGallery", "SideAccentStones", "BandShank", "InnerEngravingRing",
] as const;

export type PartName = (typeof partNames)[number];
export type ViewMode = "loading" | "ready" | "fallback";

export const details: Record<PartName, { name: string; spec: string; direction: "left" | "right" }> = {
  CenterDiamond: { name: "Center stone", spec: "VVS1 · Brilliant cut", direction: "left" },
  Prongs: { name: "Claw prongs", spec: "Six hand-finished claws", direction: "right" },
  BasketGallery: { name: "Cathedral gallery", spec: "Openwork construction", direction: "right" },
  SideAccentStones: { name: "Micro-pavé", spec: "Twelve accent stones", direction: "right" },
  BandShank: { name: "Band shank", spec: "Sculpted interior", direction: "left" },
  InnerEngravingRing: { name: "Inner detail", spec: "A discreet signature", direction: "left" },
};

export type MotionFrame = { progress: number; seconds: number; reduced: boolean };
export const phaseFor = (progress: number) => {
  for (let index = chapters.length - 1; index > 0; index--) {
    if (progress >= chapters[index].start) return index;
  }
  return 0;
};

const unit = (value: number) => Math.max(0, Math.min(1, value));
export function smooth(value: number) {
  const fraction = unit(value);
  return fraction * fraction * (3 - 2 * fraction);
}

export function separation(progress: number, delay = 0) {
  const open = smooth((progress - .2 - delay) / (.30 - delay));
  const seat = smooth((progress - .75 - delay / 2) / (.20 - delay / 2));
  return open * (1 - seat);
}
