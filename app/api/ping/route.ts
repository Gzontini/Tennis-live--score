import { supabase } from "../../../lib/supabase";
export const dynamic = "force-dynamic";
export async function GET() {
  const { error } = await supabase.rpc("heartbeat");
  return Response.json({ ok: !error }, { status: error ? 500 : 200 });
}
