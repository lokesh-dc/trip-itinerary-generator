"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Login() {
 const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 async function login() { setBusy(true);setError("");try { const {error}=await createClient().auth.signInWithOAuth({provider:"google",options:{redirectTo:`${window.location.origin}/auth/callback`}});if(error)throw error; } catch {setError("Couldn’t start Google sign-in. Check your connection and try again.");setBusy(false);} }
 return <main className="mx-auto max-w-lg px-6 py-20"><p className="text-xs font-semibold uppercase tracking-widest text-brand">Your next chapter</p><h1 className="mt-4 font-display text-5xl">Go somewhere good.</h1><p className="mt-5 leading-relaxed text-ink-2">Sign in to build and save your travel plans.</p><button disabled={busy} onClick={()=>void login()} className="mt-8 w-full rounded-full bg-brand px-6 py-4 font-semibold text-white disabled:opacity-50">{busy ? "Opening Google…" : "Continue with Google"}</button>{error&&<p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}<p className="mt-5 text-sm text-ink-2">If sign-in didn’t finish, try again using the button above.</p></main>;
}
