import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { ArrowLeft, Code, Palette, Search, Zap } from "lucide-react"

export default async function RankingDetailsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect("/auth/login")
  }

  // Get detailed rankings by area
  const { data: teams } = await supabase
    .from("teams")
    .select(`
      *,
      tournaments (
        id,
        name,
        status
      )
    `)
    .order("name")

  if (!teams) {
    return <div>Erro ao carregar dados</div>
  }

  // Get evaluation details for each team
  const teamDetails = await Promise.all(
    teams.map(async (team) => {
      const { data: evaluationDetails } = await supabase.rpc("get_team_evaluation_details", {
        team_uuid: team.id,
      })

      return {
        ...team,
        evaluationDetails: evaluationDetails || [],
      }
    }),
  )

  const areaLabels = {
    PROGRAMMING: "Programação",
    IDENTITY: "Identidade Visual",
    RESEARCH: "Pesquisa",
    FIELD: "Desempenho em Campo",
  }

  const areaIcons = {
    PROGRAMMING: Code,
    IDENTITY: Palette,
    RESEARCH: Search,
    FIELD: Zap,
  }

  const areaColors = {
    PROGRAMMING: "bg-blue-100 text-blue-800",
    IDENTITY: "bg-purple-100 text-purple-800",
    RESEARCH: "bg-green-100 text-green-800",
    FIELD: "bg-orange-100 text-orange-800",
  }

  const statusColors = {
    COMPLETED: "bg-green-100 text-green-800",
    IN_PROGRESS: "bg-blue-100 text-blue-800",
    PENDING: "bg-yellow-100 text-yellow-800",
  }

  const categoryLabels = {
    ELEMENTARY: "Ensino Fundamental",
    MIDDLE_SCHOOL: "Ensino Médio",
    HIGH_SCHOOL: "Ensino Superior",
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <Button asChild variant="outline" size="sm">
                <Link href="/ranking">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Detalhes por Área</h1>
                <p className="text-gray-600">Pontuações detalhadas por categoria de avaliação</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {teamDetails.map((team) => (
            <Card key={team.id} className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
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
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Pontuação Total</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {team.evaluationDetails
                        .reduce((total: number, detail: any) => total + (detail.area_score || 0), 0)
                        .toFixed(1)}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Object.entries(areaLabels).map(([areaKey, areaLabel]) => {
                    const areaDetail = team.evaluationDetails.find((detail: any) => detail.area === areaKey)
                    const IconComponent = areaIcons[areaKey as keyof typeof areaIcons]

                    return (
                      <div key={areaKey} className="space-y-3">
                        <div className="flex items-center gap-2">
                          <IconComponent className="w-5 h-5 text-gray-600" />
                          <h4 className="font-medium text-gray-900">{areaLabel}</h4>
                        </div>

                        {areaDetail ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-2xl font-bold text-gray-900">
                                {areaDetail.area_score.toFixed(1)}
                              </span>
                              <span className="text-sm text-gray-500">/ {areaDetail.max_area_score.toFixed(1)}</span>
                            </div>

                            <Progress
                              value={(areaDetail.area_score / areaDetail.max_area_score) * 100}
                              className="h-2"
                            />

                            <div className="space-y-2">
                              <Badge
                                className={statusColors[areaDetail.completion_status as keyof typeof statusColors]}
                              >
                                {areaDetail.completion_status === "COMPLETED"
                                  ? "Concluída"
                                  : areaDetail.completion_status === "IN_PROGRESS"
                                    ? "Em Andamento"
                                    : "Pendente"}
                              </Badge>

                              {areaDetail.judge_name && (
                                <p className="text-xs text-gray-600">Juiz: {areaDetail.judge_name}</p>
                              )}

                              {areaDetail.evaluation_notes && (
                                <p className="text-xs text-gray-600 italic">"{areaDetail.evaluation_notes}"</p>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-2xl font-bold text-gray-400">0.0</span>
                              <span className="text-sm text-gray-400">/ 0.0</span>
                            </div>

                            <Progress value={0} className="h-2" />

                            <Badge className="bg-gray-100 text-gray-600">Não Avaliada</Badge>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {team.tournaments && (
                  <div className="mt-6 pt-6 border-t">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Torneio:</p>
                        <p className="text-sm text-gray-600">{team.tournaments.name}</p>
                      </div>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/ranking/team/${team.id}`}>Ver Mais Detalhes</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {teamDetails.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Nenhuma Equipe Encontrada</CardTitle>
              <CardDescription>Ainda não há equipes cadastradas no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                As equipes aparecerão aqui conforme forem sendo cadastradas no torneio.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
