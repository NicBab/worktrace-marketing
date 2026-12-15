import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  const clientUrl =
    process.env.NEXT_PUBLIC_CLIENT_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3001";

  redirect(`${clientUrl.replace(/\/$/, "")}/login`);
}