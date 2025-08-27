import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { EvaluationForm } from "@/components/evaluation-form"

export default async function EvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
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

  if (!profile || (profile.role !== "JUDGE" && profile.role !== "ADMIN")) {
    redirect("/evaluations")
  }

  // Get evaluation with team and criteria data
  const { data: evaluation } = await supabase
    .from("evaluations")
    .select(`
      *,
      teams (
        id,
        name,
        school,
        category,
        primary_color,
        secondary_color,
        icon_name,
        tournaments (
          id,
          name,
          status
        )
      )
    `)
    .eq("id", id)
    .eq("judge_id", user.id)
    .single()

  if (!evaluation) {
    redirect("/evaluations")
  }

  // Get criteria for this evaluation area and tournament
  const { data: criteria } = await supabase
    .from("criteria")
    .select("*")
    .eq("area", evaluation.area)
    .eq("tournament_id", evaluation.teams.tournaments.id)
    .order("name")

  // Get existing scores for this evaluation
  const { data: existingScores } = await supabase.from("scores").select("*").eq("evaluation_id", evaluation.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <EvaluationForm evaluation={evaluation} criteria={criteria || []} existingScores={existingScores || []} />
    </div>
  )
}
