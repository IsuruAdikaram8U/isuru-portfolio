import { z } from "zod";

/** Validation shared between the contact form and POST /api/contact. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(120, "Email is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least a short message (10+ characters).")
    .max(2000, "Message is too long (max 2000 characters)."),
  /** Hidden spam trap — real visitors leave this empty. */
  website: z.string().max(200).optional(),
});

export type ContactPayload = z.infer<typeof contactSchema>;
