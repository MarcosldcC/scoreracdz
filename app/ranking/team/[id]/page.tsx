import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { ArrowLeft, User, Mail, Phone, Calendar, Trophy } from "lucide-react"

export default async function TeamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect("/auth/login")
  }

  // Get team details
  const { data: team } = await supabase
    .from("teams")
    .select(`
      *,
      tournaments (
        id,
        name,
        status,
        start_date,
        end_date
      )
    `)
    .eq("id", id)
    .single()

  if (!team) {
    redirect("/ranking")
  }

  // Get evaluation details for this team
  const { data: evaluationDetails } = await supabase.rpc("get_team_evaluation_details", {
    team_uuid: team.id,
  })

  // Get all evaluations for this team with scores
  const { data: evaluations } = await supabase
    .from("evaluations")
    .select(`
      *,
      users (
        name
      ),
      scores (
        *,
        criteria (
          name,
          description,
          max_score,
          weight
        )
      )
    `)
    .eq("team_id", team.id)
    .order("created_at", { ascending: false })

  const areaLabels = {
    PROGRAMMING: "Programação",
    IDENTITY: "Identidade Visual",
    RESEARCH: "Pesquisa",
    FIELD: "Desempenho em Campo",
  }

  const statusLabels = {
    PENDING: "Pendente",
    IN_PROGRESS: "Em Andamento",
    COMPLETED: "Concluída",
    CANCELLED: "Cancelada",
  }

  const statusColors = {
    PENDING: "bg-yellow-100 text-yellow-800",
    IN_PROGRESS: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
  }

  const categoryLabels = {
    ELEMENTARY: "Ensino Fundamental",
    MIDDLE_SCHOOL: "Ensino Médio",
    HIGH_SCHOOL: "Ensino Superior",
  }

  // Calculate total score
  const totalScore = evaluationDetails?.reduce((total: number, detail: any) => total + (detail.area_score || 0), 0) || 0
  const maxPossibleScore =
    evaluationDetails?.reduce((total: number, detail: any) => total + (detail.max_area_score || 0), 0) || 0

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <Button asChild variant="outline" size="sm">
                <Link href="/ranking">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar ao Ranking
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Detalhes da Equipe</h1>
                <p className="text-gray-600">Informações completas e histórico de avaliações</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Team Overview */}
          <Card className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <TeamBadge
                    name={team.name}
                    primaryColor={team.primary_color}
                    secondaryColor={team.secondary_color}
                    iconName={team.icon_name}
                    size="lg"
                  />
                  <div className="flex gap-2">
                    <Badge variant="outline">{team.school}</Badge>
                    <Badge variant="outline">{categoryLabels[team.category as keyof typeof categoryLabels]}</Badge>
                    <Badge variant="outline">{team.members_count} membros</Badge>
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-gray-600">Pontuação Total</span>
                  </div>
                  <p className="text-4xl font-bold text-blue-600">{totalScore.toFixed(1)}</p>
                  <p className="text-sm text-gray-500">de {maxPossibleScore.toFixed(1)} possíveis</p>
                  <Progress value={maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0} className="w-32" />
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Informações da Equipe</h3>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Escola:</strong> {team.school}
                    </p>
                    <p>
                      <strong>Categoria:</strong> {categoryLabels[team.category as keyof typeof categoryLabels]}
                    </p>
                    <p>
                      <strong>Membros:</strong> {team.members_count}
                    </p>
                    <p>
                      <strong>Torneio:</strong> {team.tournaments.name}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Dados do Técnico</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span>{team.coach_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span>{team.coach_email}</span>
                    </div>
                    {team.coach_phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span>{team.coach_phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Evaluation Details by Area */}
          <Card>
            <CardHeader>
              <CardTitle>Pontuações por Área</CardTitle>
              <CardDescription>Detalhamento das avaliações em cada categoria</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {evaluationDetails?.map((detail: any) => (
                  <div key={detail.area} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">
                        {areaLabels[detail.area as keyof typeof areaLabels]}
                      </h4>
                      <Badge
                        className={
                          detail.completion_status === "COMPLETED"
                            ? "bg-green-100 text-green-800"
                            : detail.completion_status === "IN_PROGRESS"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {detail.completion_status === "COMPLETED"
                          ? "Concluída"
                          : detail.completion_status === "IN_PROGRESS"
                            ? "Em Andamento"
                            : "Pendente"}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-blue-600">{detail.area_score.toFixed(1)}</span>
                        <span className="text-sm text-gray-500">/ {detail.max_area_score.toFixed(1)}</span>
                      </div>
                      <Progress value={(detail.area_score / detail.max_area_score) * 100} className="h-2" />
                    </div>

                    {detail.judge_name && (
                      <p className="text-sm text-gray-600">
                        <strong>Juiz:</strong> {detail.judge_name}
                      </p>
                    )}

                    {detail.evaluation_notes && (
                      <div className="p-3 bg-gray-50 rounded text-sm text-gray-700">
                        <strong>Observações:</strong> {detail.evaluation_notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Detailed Evaluations */}
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Avaliações</CardTitle>
              <CardDescription>Todas as avaliações realizadas para esta equipe</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {evaluations?.map((evaluation) => (
                  <div key={evaluation.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-medium text-gray-900">
                          {areaLabels[evaluation.area as keyof typeof areaLabels]}
                        </h4>
                        <p className="text-sm text-gray-600">Juiz: {evaluation.users.name}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <Badge className={statusColors[evaluation.status as keyof typeof statusColors]}>
                          {statusLabels[evaluation.status as keyof typeof statusLabels]}
                        </Badge>
                        {evaluation.completed_at && (
                          <p className="text-xs text-gray-500">
                            <Calendar className="w-3 h-3 inline mr-1" />
                            {new Date(evaluation.completed_at).toLocaleString("pt-BR")}
                          </p>
                        )}
                      </div>
                    </div>

                    {evaluation.scores && evaluation.scores.length > 0 && (
                      <div className="space-y-3">
                        <h5 className="text-sm font-medium text-gray-700">Pontuações por Critério:</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {evaluation.scores.map((score: any) => (
                            <div key={score.id} className="p-3 bg-gray-50 rounded text-sm">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium">{score.criteria.name}</span>
                                <span className="text-blue-600 font-bold">
                                  {score.score}/{score.criteria.max_score}
                                </span>
                              </div>
                              <Progress value={(score.score / score.criteria.max_score) * 100} className="h-1 mb-2" />
                              {score.comments && <p className="text-gray-600 italic">"{score.comments}"</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {evaluation.notes && (
                      <div className="p-3 bg-blue-50 rounded text-sm">
                        <strong>Observações Gerais:</strong> {evaluation.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {(!evaluations || evaluations.length === 0) && (
                <p className="text-center text-gray-500 py-8">Nenhuma avaliação encontrada para esta equipe.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
