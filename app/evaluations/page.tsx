import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import Link from "next/link"
import { Clock, CheckCircle, AlertCircle, Play } from "lucide-react"

export default async function EvaluationsPage() {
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
    redirect("/dashboard")
  }

  // Get evaluations assigned to this judge
  const { data: evaluations } = await supabase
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
    .eq("judge_id", user.id)
    .order("created_at", { ascending: false })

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

  const statusIcons = {
    PENDING: AlertCircle,
    IN_PROGRESS: Clock,
    COMPLETED: CheckCircle,
    CANCELLED: AlertCircle,
  }

  const areaLabels = {
    PROGRAMMING: "Programação",
    IDENTITY: "Identidade Visual",
    RESEARCH: "Pesquisa",
    FIELD: "Desempenho em Campo",
  }

  const areaColors = {
    PROGRAMMING: "bg-blue-100 text-blue-800",
    IDENTITY: "bg-purple-100 text-purple-800",
    RESEARCH: "bg-green-100 text-green-800",
    FIELD: "bg-orange-100 text-orange-800",
  }

  const categoryLabels = {
    ELEMENTARY: "Fundamental",
    MIDDLE_SCHOOL: "Médio",
    HIGH_SCHOOL: "Superior",
  }

  // Group evaluations by status
  const pendingEvaluations = evaluations?.filter((e) => e.status === "PENDING") || []
  const inProgressEvaluations = evaluations?.filter((e) => e.status === "IN_PROGRESS") || []
  const completedEvaluations = evaluations?.filter((e) => e.status === "COMPLETED") || []

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Minhas Avaliações</h1>
              <p className="text-gray-600">Avalie equipes nas diferentes áreas do torneio</p>
            </div>
            <Button asChild>
              <Link href="/dashboard">Voltar ao Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{pendingEvaluations.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Em Andamento</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{inProgressEvaluations.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Concluídas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{completedEvaluations.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total</CardTitle>
              <Clock className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{evaluations?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Evaluations */}
        {pendingEvaluations.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Avaliações Pendentes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingEvaluations.map((evaluation) => (
                <Card key={evaluation.id} className="hover:shadow-lg transition-shadow border-yellow-200">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <TeamBadge
                          name={evaluation.teams.name}
                          primaryColor={evaluation.teams.primary_color}
                          secondaryColor={evaluation.teams.secondary_color}
                          iconName={evaluation.teams.icon_name}
                        />
                        <div className="flex gap-2">
                          <Badge className={areaColors[evaluation.area as keyof typeof areaColors]}>
                            {areaLabels[evaluation.area as keyof typeof areaLabels]}
                          </Badge>
                          <Badge className={statusColors[evaluation.status as keyof typeof statusColors]}>
                            {statusLabels[evaluation.status as keyof typeof statusLabels]}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{evaluation.teams.school}</p>
                      <p className="text-sm text-gray-600">
                        {categoryLabels[evaluation.teams.category as keyof typeof categoryLabels]}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Torneio:</p>
                      <p className="text-sm text-gray-600">{evaluation.teams.tournaments.name}</p>
                    </div>

                    <Button asChild className="w-full">
                      <Link href={`/evaluations/${evaluation.id}`}>
                        <Play className="w-4 h-4 mr-2" />
                        Iniciar Avaliação
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* In Progress Evaluations */}
        {inProgressEvaluations.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Avaliações em Andamento</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inProgressEvaluations.map((evaluation) => (
                <Card key={evaluation.id} className="hover:shadow-lg transition-shadow border-blue-200">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <TeamBadge
                          name={evaluation.teams.name}
                          primaryColor={evaluation.teams.primary_color}
                          secondaryColor={evaluation.teams.secondary_color}
                          iconName={evaluation.teams.icon_name}
                        />
                        <div className="flex gap-2">
                          <Badge className={areaColors[evaluation.area as keyof typeof areaColors]}>
                            {areaLabels[evaluation.area as keyof typeof areaLabels]}
                          </Badge>
                          <Badge className={statusColors[evaluation.status as keyof typeof statusColors]}>
                            {statusLabels[evaluation.status as keyof typeof statusLabels]}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{evaluation.teams.school}</p>
                      <p className="text-sm text-gray-600">
                        {categoryLabels[evaluation.teams.category as keyof typeof categoryLabels]}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-700">
                        <strong>Iniciada em:</strong>{" "}
                        {evaluation.started_at
                          ? new Date(evaluation.started_at).toLocaleString("pt-BR")
                          : "Data não disponível"}
                      </p>
                    </div>

                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href={`/evaluations/${evaluation.id}`}>Continuar Avaliação</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Completed Evaluations */}
        {completedEvaluations.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Avaliações Concluídas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedEvaluations.map((evaluation) => (
                <Card key={evaluation.id} className="hover:shadow-lg transition-shadow border-green-200">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <TeamBadge
                          name={evaluation.teams.name}
                          primaryColor={evaluation.teams.primary_color}
                          secondaryColor={evaluation.teams.secondary_color}
                          iconName={evaluation.teams.icon_name}
                        />
                        <div className="flex gap-2">
                          <Badge className={areaColors[evaluation.area as keyof typeof areaColors]}>
                            {areaLabels[evaluation.area as keyof typeof areaLabels]}
                          </Badge>
                          <Badge className={statusColors[evaluation.status as keyof typeof statusColors]}>
                            {statusLabels[evaluation.status as keyof typeof statusLabels]}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{evaluation.teams.school}</p>
                      <p className="text-sm text-gray-600">
                        {categoryLabels[evaluation.teams.category as keyof typeof categoryLabels]}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-700">
                        <strong>Concluída em:</strong>{" "}
                        {evaluation.completed_at
                          ? new Date(evaluation.completed_at).toLocaleString("pt-BR")
                          : "Data não disponível"}
                      </p>
                    </div>

                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href={`/evaluations/${evaluation.id}`}>Ver Detalhes</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {(!evaluations || evaluations.length === 0) && (
          <Card>
            <CardHeader>
              <CardTitle>Nenhuma Avaliação Atribuída</CardTitle>
              <CardDescription>Você ainda não tem avaliações atribuídas para realizar.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Entre em contato com o administrador do torneio para receber suas atribuições de avaliação.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
