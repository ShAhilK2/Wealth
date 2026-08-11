import { z } from "zod";

export const signupSchema = z.object({
  firstName: z.string().trim().min(1, "First Name is Required"),
  lastName: z.string().trim().min(1, "Last Name is Required"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type SignUpFormValues = z.infer<typeof signupSchema>;

export const signInSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const CodeFormSchema = z.object({
  code: z.string().min(1, "Enter the verification code"),
});

export type CodeFormValues = z.infer<typeof CodeFormSchema>;
