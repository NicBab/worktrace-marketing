import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";
export const metadata: Metadata = { title: "Register", robots: { index: false, follow: false } };
export default function Page() { return <AuthForm initialMode="register" />; }
