import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { Trophy, Medal, Award, Target, TrendingUp } from "lucide-react"

export default async function RankingPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect("/auth/login")
  }

  // Get team rankings using the view
  const { data: rankings } = await supabase.from("team_rankings").select("*").order("total_score", { ascending: false })

  // Get active tournaments for context
  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("id, name, status")
    .eq("status", "ACTIVE")
    .order("created_at", { ascending: false })

  const categoryLabels = {
    ELEMENTARY: "Ensino Fundamental",
    MIDDLE_SCHOOL: "Ensino Médio",
    HIGH_SCHOOL: "Ensino Superior",
  }

  const categoryColors = {
    ELEMENTARY: "bg-green-100 text-green-800",
    MIDDLE_SCHOOL: "bg-blue-100 text-blue-800",
    HIGH_SCHOOL: "bg-purple-100 text-purple-800",
  }

  // Group rankings by category
  const rankingsByCategory = rankings?.reduce(
    (acc, team) => {
      if (!acc[team.category]) acc[team.category] = []
      acc[team.category].push(team)
      return acc
    },
    {} as Record<string, any[]>,
  )

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />
      default:
        return (
          <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">{position}</span>
        )
    }
  }

  const getRankBadgeColor = (position: number) => {
    switch (position) {
      case 1:
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case 2:
        return "bg-gray-100 text-gray-800 border-gray-300"
      case 3:
        return "bg-amber-100 text-amber-800 border-amber-300"
      default:
        return "bg-blue-100 text-blue-800 border-blue-300"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ranking Geral</h1>
              <p className="text-gray-600">Classificação das equipes em tempo real</p>
            </div>
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/ranking/details">Ver Detalhes por Área</Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard">Voltar ao Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tournament Info */}
        {tournaments && tournaments.length > 0 && (
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Torneios Ativos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {tournaments.map((tournament) => (
                    <Badge key={tournament.id} variant="outline" className="bg-green-50 text-green-700">
                      {tournament.name}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Equipes</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rankings?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avaliações Completas</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {rankings?.reduce((sum, team) => sum + team.completed_evaluations, 0) || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Maior Pontuação</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {rankings && rankings.length > 0 ? rankings[0].total_score.toFixed(1) : "0.0"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progresso Médio</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {rankings && rankings.length > 0
                  ? (rankings.reduce((sum, team) => sum + team.completion_percentage, 0) / rankings.length).toFixed(1)
                  : "0.0"}
                %
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Rankings by Category */}
        {rankingsByCategory &&
          Object.entries(rankingsByCategory).map(([category, teams]) => (
            <div key={category} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </h2>
                <Badge className={categoryColors[category as keyof typeof categoryColors]}>
                  {teams.length} equipes
                </Badge>
              </div>

              <div className="space-y-4">
                {teams.map((team, index) => {
                  const position = index + 1
                  return (
                    <Card key={team.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              {getRankIcon(position)}
                              <Badge className={`${getRankBadgeColor(position)} border`}>#{position}</Badge>
                            </div>

                            <div className="space-y-2">
                              <TeamBadge
                                name={team.name}
                                primaryColor={team.primary_color}
                                secondaryColor={team.secondary_color}
                                iconName={team.icon_name}
                                size="lg"
                              />
                              <p className="text-sm text-gray-600">{team.school}</p>
                            </div>
                          </div>

                          <div className="text-right space-y-2">
                            <div>
                              <p className="text-2xl font-bold text-blue-600">{team.total_score.toFixed(1)}</p>
                              <p className="text-sm text-gray-500">pontos</p>
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <span className="text-gray-600">Progresso:</span>
                                <span className="font-medium">{team.completion_percentage.toFixed(0)}%</span>
                              </div>
                              <Progress value={team.completion_percentage} className="w-24 h-2" />
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t">
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>
                              Avaliações: {team.completed_evaluations}/{team.total_evaluations}
                            </span>
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/ranking/team/${team.id}`}>Ver Detalhes</Link>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}

        {/* Empty State */}
        {(!rankings || rankings.length === 0) && (
          <Card>
            <CardHeader>
              <CardTitle>Nenhuma Equipe Encontrada</CardTitle>
              <CardDescription>Ainda não há equipes com avaliações para exibir no ranking.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                As equipes aparecerão aqui conforme as avaliações forem sendo realizadas.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
