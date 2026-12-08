import { z } from "zod";

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use o formato AAAA-MM");
const endSchema = z.union([monthSchema, z.literal("atual")]);

export const ProfileSchema = z.object({
  name: z.string().min(1).max(120),
  headline: z.string().max(160),
  summary: z.string().max(1200).default(""),
  location: z.string().max(120).optional(),
  skills: z.array(z.string().min(1).max(60)).min(1).max(60),
  experience: z
    .array(
      z.object({
        company: z.string().min(1).max(120),
        role: z.string().min(1).max(120),
        start: monthSchema,
        end: endSchema,
        highlights: z.array(z.string().min(1).max(400)).max(12),
      }),
    )
    .max(15),
  education: z
    .array(
      z.object({
        institution: z.string().min(1).max(160),
        degree: z.string().min(1).max(160),
        year: z.string().max(10),
      }),
    )
    .max(8),
});

export const GenerationSchema = z.object({
  cv: z.object({
    headline: z.string(),
    summary: z.string(),
    skills: z.array(z.string()),
    experience: z.array(
      z.object({
        company: z.string(),
        role: z.string(),
        start: z.string(),
        end: z.string(),
        bullets: z.array(z.string()),
      }),
    ),
    education: z.array(
      z.object({ institution: z.string(), degree: z.string(), year: z.string() }),
    ),
  }),
  coverLetter: z.string().min(1),
});

export const RequestSchema = z.object({
  job: z.string().trim().min(30, "Cole a descrição completa da vaga.").max(15000),
  profile: ProfileSchema,
});

export type Profile = z.infer<typeof ProfileSchema>;
export type Generation = z.infer<typeof GenerationSchema>;
