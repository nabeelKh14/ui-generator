import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);

// ============================================
// CINEMATIC INFOGRAPHIC VIDEO SYSTEM
// Main export file
// ============================================

// Schemas & Types
export * from "./schemas/CinematicInfographicSpec";

// Component Registry
export * from "./component-registry/visualCapabilityRegistry";

// Design System
export * from "./design-system/stylePresets";

// Planner
export * from "./planner/scenePlanningRules";
export * from "./planner/componentSelectionEngine";

// Utilities
export * from "./utils/specValidator";

// Examples (import with require for JSON)
export const ExampleProductionSpec = require("./examples/productionSpec.example.json");

// Version
export const SYSTEM_VERSION = "2.0.0";
export const SPEC_VERSION = "1.0.0";
