import { z } from "zod";

export const projectSettingsSchema = z.object({
  aspectRatio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
});

export const projectFileSchema = z.object({
  version: z.literal(1),
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  createdAt: z.iso.datetime(),
  settings: projectSettingsSchema,
});

export type ProjectSettings = z.infer<typeof projectSettingsSchema>;
export type ProjectFile = z.infer<typeof projectFileSchema>;
