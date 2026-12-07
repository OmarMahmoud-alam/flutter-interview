import { coreDetails } from "./core";
import { deliveryDetails } from "./delivery";
import { engineeringDetails } from "./engineering";
import type { Detail } from "./types";

/** Explanations shown under each diagram, keyed by the diagram's English title. */
export const details: Record<string, Detail[]> = {
  ...coreDetails,
  ...engineeringDetails,
  ...deliveryDetails,
};
