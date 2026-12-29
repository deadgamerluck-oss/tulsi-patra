import { z } from "zod";
import { SERVICE_SLUGS } from "./site";

export const bookingSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(6).max(20).regex(/^[+\d\s()-]+$/),
  email: z.union([z.literal(""), z.string().trim().email().max(255)]),
  city: z.string().trim().min(1).max(100),
  service: z.enum(SERVICE_SLUGS),
  preferred_dates: z.string().trim().max(120),
  audience: z.string().trim().max(60),
  message: z.string().trim().max(1500),
  language: z.enum(["en", "hi", "gu"]),
  website: z.string().max(0),
});
export type BookingInput = z.infer<typeof bookingSchema>;
