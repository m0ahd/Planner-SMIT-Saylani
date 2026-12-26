import { Suspense } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SignIn } from "@/components/SignIn";
import { KanbanBoard } from "@/components/KanbanBoard";

export const instant = false;

export default function HomePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading workspace...</div>}>
      <AuthenticatedHome />
    </Suspense>
  );
}

async function AuthenticatedHome() {
  await io();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <SignIn />;
  return <KanbanBoard userId={user.id} userEmail={user.email ?? ""} />;
}
