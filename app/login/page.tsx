import { redirect } from "next/navigation";
import { getRequestUser } from "@/lib/supabase/request-context";
import GoogleSignIn from "./google-sign-in";

export default async function Login() {
  if (await getRequestUser()) redirect("/trips");

  return (
    <main className="mx-auto max-w-lg px-6 py-20">
      <p className="text-xs font-semibold uppercase tracking-widest text-brand">Your next chapter</p>
      <h1 className="mt-4 font-display text-5xl">Go somewhere good.</h1>
      <p className="mt-5 leading-relaxed text-ink-2">Sign in to build and save your travel plans.</p>
      <GoogleSignIn />
      <p className="mt-5 text-sm text-ink-2">If sign-in didn’t finish, try again using the button above.</p>
    </main>
  );
}
