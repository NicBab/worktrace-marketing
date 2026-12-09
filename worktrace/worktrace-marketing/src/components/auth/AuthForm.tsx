"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/landing/Logo";
import { authRequest, enterPortal, type Session } from "@/lib/auth-api";
export type Mode = "login" | "register" | "verify-email" | "forgot-password" | "reset-password";
const titles: Record<Mode,string> = { login: "Welcome back", register: "Create your workspace", "verify-email": "Verify your email", "forgot-password": "Recover your account", "reset-password": "Reset your password" };
const fieldClass = "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary";
export default function AuthForm({ initialMode }: { initialMode: Mode }) {
 const [mode,setMode] = useState(initialMode);
 const [email,setEmail] = useState("");
 const [busy,setBusy] = useState(false);
 const [error,setError] = useState("");
 const [notice,setNotice] = useState("");
 const [session,setSession] = useState<Session|null>(null);
 const lock = useRef(false);
 useEffect(() => {
   if (initialMode !== "login") return;
   const controller = new AbortController();
   authRequest<Session>("me?portal=office", undefined, controller.signal).then(setSession).catch(() => {});
   return () => controller.abort();
 }, [initialMode]);
 function change(next: Mode, message = "") { setMode(next); setError(""); setNotice(message); }
 async function submit(event: FormEvent<HTMLFormElement>) {
   event.preventDefault(); if(lock.current) return; lock.current=true; setBusy(true); setError(""); setNotice("");
   const form = new FormData(event.currentTarget); const val = (key:string) => String(form.get(key) ?? "");
   try {
     if (mode === "login") { enterPortal(await authRequest<Session>("login", {email:email.trim(),password:val("password"),portal:"office"})); }
     else if (mode === "register") {
       if(val("password") !== val("confirmPassword")) throw new Error("Passwords must match.");
       await authRequest("register", {email:email.trim(),password:val("password"),firstName:val("firstName"),lastName:val("lastName"),organization:{name:val("organization").trim(),slug:val("slug").trim().toLowerCase()}});
       change("verify-email", "Enter the six-digit code sent to your email.");
     } else if (mode === "verify-email") { await authRequest("verify-email",{email:email.trim(),token:val("token").trim()}); change("login","Email verified. Please sign in."); }
     else if (mode === "forgot-password") { await authRequest("request-password-reset",{email:email.trim()}); change("reset-password","If eligible, a reset token has been sent to your email."); }
     else { await authRequest("reset-password",{token:val("token").trim(),password:val("password"),confirmPassword:val("confirmPassword")}); change("login","Password reset. Please sign in."); }
   } catch(e) { setError(e instanceof Error ? e.message : "Request failed. Please try again."); } finally { lock.current=false; setBusy(false); }
 }
 async function resend() { if(lock.current) return; lock.current=true; setBusy(true); setError(""); setNotice(""); try { await authRequest("resend-email-verification",{email:email.trim()}); setNotice("If eligible, a verification email will be sent."); } catch(e) { setError(e instanceof Error ? e.message : "Request failed."); } finally { lock.current=false; setBusy(false); } }
 const field = (name:string,label:string,options:React.InputHTMLAttributes<HTMLInputElement>={}) => <label className="block space-y-1.5"><span className="text-sm font-medium">{label}</span><input name={name} required className={fieldClass} {...options}/></label>;
 return <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-glow"><div className="w-full max-w-md"><Link href="/" className="flex items-center justify-center gap-2.5 mb-8"><Logo className="h-9 w-9"/><span className="text-xl font-bold">WorkTrace</span></Link><section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-elegant"><h1 className="text-2xl font-bold tracking-tight">{titles[mode]}</h1><p className="text-sm text-muted-foreground mt-2 mb-6">{mode === "register" ? "Set up your organization and owner account." : "Secure access to your WorkTrace account."}</p>
 {session && mode === "login" && <Button className="w-full mb-4" onClick={()=>{try {enterPortal(session);} catch(e){setError(e instanceof Error?e.message:"Invalid destination.");}}}>Continue to workspace</Button>}
 {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}{notice && <p role="status" className="mb-4 text-sm text-success">{notice}</p>}
 <form key={mode} onSubmit={submit} className="space-y-4"><fieldset disabled={busy} className="space-y-4">
 {mode === "register" && <div className="grid grid-cols-2 gap-3">{field("firstName","First name",{maxLength:100,autoComplete:"given-name"})}{field("lastName","Last name",{maxLength:100,autoComplete:"family-name"})}</div>}
 {mode !== "reset-password" && <label className="block space-y-1.5"><span className="text-sm font-medium">Email</span><input type="email" name="email" required maxLength={254} autoComplete="email" className={fieldClass} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {mode === "register" && <>{field("organization","Organization name",{maxLength:150})}{field("slug","Organization identifier",{maxLength:80,pattern:"[a-z0-9]+(-[a-z0-9]+)*",placeholder:"your-company"})}</>}
 {mode === "verify-email" && field("token","Verification code",{inputMode:"numeric",autoComplete:"one-time-code",pattern:"[0-9]{6}",maxLength:6})}
 {mode === "reset-password" && field("token","Reset token",{pattern:"[a-f0-9]{128}",maxLength:128,autoComplete:"off"})}
 {(mode === "login" || mode === "register" || mode === "reset-password") && field("password","Password",{type:"password",minLength:mode === "login"?1:12,maxLength:72,autoComplete:mode === "login"?"current-password":"new-password"})}
 {(mode === "register" || mode === "reset-password") && field("confirmPassword","Confirm password",{type:"password",minLength:12,maxLength:72,autoComplete:"new-password"})}
 <Button type="submit" variant="hero" className="w-full" disabled={busy}>{busy?"Please wait…":({login:"Sign in",register:"Create account","verify-email":"Verify email","forgot-password":"Send reset token","reset-password":"Reset password"}[mode])}</Button></fieldset></form>
 <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm text-primary">
 {mode === "login" ? <><Link href="/register">Create account</Link><Link href="/forgot-password">Forgot password?</Link><Link href="/verify-email">Verify email</Link></> : <button disabled={busy} onClick={()=>change("login")} className="hover:underline">Back to sign in</button>}
 {mode === "verify-email" && <button disabled={busy || !email} onClick={resend} className="hover:underline">Resend code</button>}
 {mode === "forgot-password" && <Link href="/reset-password">Already have a token?</Link>}
 </div></section><Link href="/" className="block mt-6 text-center text-sm text-muted-foreground">Back to home</Link></div></main>;
}
