import { z } from "zod";

/** Validation shared between the contact form and POST /api/contact. */
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(120, "Email is too long."),
  message: z.string().trim().min(1, "Please write a message."),
  /** Hidden spam trap — real visitors leave this empty. */
  website: z.string().max(200).optional(),
});

export type ContactPayload = z.infer<typeof contactSchema>;
