import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TeamForm } from "@/components/team-form"

export default async function NewTeamPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect("/auth/login")
  }

  // Get user profile with role
  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single()

  if (!profile || (profile.role !== "ADMIN" && profile.role !== "JUDGE")) {
    redirect("/teams")
  }

  // Get active tournaments
  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("id, name, status")
    .in("status", ["DRAFT", "ACTIVE"])
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Nova Equipe</h1>
            <p className="text-gray-600">Cadastre uma nova equipe no torneio</p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TeamForm tournaments={tournaments || []} />
      </div>
    </div>
  )
}
