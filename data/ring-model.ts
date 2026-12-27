import type { PartName } from "../components/story/choreography";

export const assemblyModel = {
  url: process.env.NEXT_PUBLIC_AURELIA_ASSEMBLY_GLB,
  // Add entries only when a supplied asset uses different names.
  names: {} as Partial<Record<PartName, string>>,
};
