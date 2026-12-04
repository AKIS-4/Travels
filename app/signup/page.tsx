import type { Metadata } from "next";
import SignUpForm from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create Account — Anand Travels",
  description: "Join Anand Travels and track your travel requests.",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
