import { z } from "zod";

export const ThreeDPolicySchema = z.enum(["conservative", "moderate", "generous"]);
export type ThreeDPolicy = z.infer<typeof ThreeDPolicySchema>;
