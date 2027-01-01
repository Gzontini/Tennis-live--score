import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export type Match = { id: string; tennis_math_url: string; court: string; start_at: string; end_at: string | null; banner: string | null };
