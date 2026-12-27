import "server-only";
import { getVerifiedIdentity } from "@/lib/supabase/identity";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// React cache is scoped to a server render/request, never shared between users.
export const getRequestContext = cache(async () => {
  const supabase = await createClient();
  const user = await getVerifiedIdentity(supabase);
  return { supabase, user };
});

export async function getRequestUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const { user } = await getRequestContext();
  return user;
}
