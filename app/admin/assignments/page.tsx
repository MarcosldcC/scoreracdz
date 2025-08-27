import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import Link from "next/link"
import { Plus, UserCheck, Clock, CheckCircle, ArrowLeft, Users } from "lucide-react"

export default async function AdminAssignmentsPage() {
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

  if (!profile || profile.role !== "ADMIN") {
    redirect("/dashboard")
  }

  // Get all evaluations with team and judge info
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
      ),
      users (
        id,
        name,
        email
      )
    `)
    .order("created_at", { ascending: false })

  // Get judges for assignment
  const { data: judges } = await supabase.from("users").select("*").eq("role", "JUDGE").order("name")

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
            <div className="flex items-center gap-4">
              <Button asChild variant="outline" size="sm">
                <Link href="/admin">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Atribuir Avaliações</h1>
                <p className="text-gray-600">Designar juízes para avaliar equipes</p>
              </div>
            </div>
            <Button asChild>
              <Link href="/admin/assignments/new">
                <Plus className="w-4 h-4 mr-2" />
                Nova Atribuição
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Avaliações</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{evaluations?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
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
        </div>

        {/* Judges Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Juízes Disponíveis
            </CardTitle>
            <CardDescription>Juízes cadastrados no sistema para realizar avaliações</CardDescription>
          </CardHeader>
          <CardContent>
            {judges && judges.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {judges.map((judge) => {
                  const judgeEvaluations = evaluations?.filter((e) => e.judge_id === judge.id) || []
                  const completedCount = judgeEvaluations.filter((e) => e.status === "COMPLETED").length
                  const pendingCount = judgeEvaluations.filter((e) => e.status === "PENDING").length

                  return (
                    <div key={judge.id} className="p-4 border rounded-lg space-y-2">
                      <h4 className="font-medium text-gray-900">{judge.name}</h4>
                      <p className="text-sm text-gray-600">{judge.email}</p>
                      <div className="flex gap-2">
                        <Badge className="bg-green-100 text-green-800">{completedCount} concluídas</Badge>
                        <Badge className="bg-yellow-100 text-yellow-800">{pendingCount} pendentes</Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-gray-500">Nenhum juiz cadastrado no sistema.</p>
            )}
          </CardContent>
        </Card>

        {/* Evaluations by Status */}
        <div className="space-y-8">
          {/* Pending Evaluations */}
          {pendingEvaluations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-yellow-600" />
                  Avaliações Pendentes ({pendingEvaluations.length})
                </CardTitle>
                <CardDescription>Avaliações que ainda não foram iniciadas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingEvaluations.map((evaluation) => (
                    <div key={evaluation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <TeamBadge
                          name={evaluation.teams.name}
                          primaryColor={evaluation.teams.primary_color}
                          secondaryColor={evaluation.teams.secondary_color}
                          iconName={evaluation.teams.icon_name}
                        />
                        <div className="space-y-1">
                          <div className="flex gap-2">
                            <Badge className={areaColors[evaluation.area as keyof typeof areaColors]}>
                              {areaLabels[evaluation.area as keyof typeof areaLabels]}
                            </Badge>
                            <Badge variant="outline">
                              {categoryLabels[evaluation.teams.category as keyof typeof categoryLabels]}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            {evaluation.teams.school} | Juiz: {evaluation.users.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/assignments/${evaluation.id}/edit`}>Reatribuir</Link>
                        </Button>
                        <Button asChild size="sm">
                          <Link href={`/evaluations/${evaluation.id}`}>Ver Avaliação</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* In Progress Evaluations */}
          {inProgressEvaluations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Avaliações em Andamento ({inProgressEvaluations.length})
                </CardTitle>
                <CardDescription>Avaliações que foram iniciadas pelos juízes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inProgressEvaluations.map((evaluation) => (
                    <div key={evaluation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <TeamBadge
                          name={evaluation.teams.name}
                          primaryColor={evaluation.teams.primary_color}
                          secondaryColor={evaluation.teams.secondary_color}
                          iconName={evaluation.teams.icon_name}
                        />
                        <div className="space-y-1">
                          <div className="flex gap-2">
                            <Badge className={areaColors[evaluation.area as keyof typeof areaColors]}>
                              {areaLabels[evaluation.area as keyof typeof areaLabels]}
                            </Badge>
                            <Badge className="bg-blue-100 text-blue-800">Em Andamento</Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            {evaluation.teams.school} | Juiz: {evaluation.users.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            Iniciada em {new Date(evaluation.started_at).toLocaleString("pt-BR")}
                          </p>
                        </div>
                      </div>
                      <Button asChild size="sm">
                        <Link href={`/evaluations/${evaluation.id}`}>Acompanhar</Link>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Completed Evaluations */}
          {completedEvaluations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Avaliações Concluídas ({completedEvaluations.length})
                </CardTitle>
                <CardDescription>Avaliações finalizadas pelos juízes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {completedEvaluations.slice(0, 10).map((evaluation) => (
                    <div key={evaluation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <TeamBadge
                          name={evaluation.teams.name}
                          primaryColor={evaluation.teams.primary_color}
                          secondaryColor={evaluation.teams.secondary_color}
                          iconName={evaluation.teams.icon_name}
                        />
                        <div className="space-y-1">
                          <div className="flex gap-2">
                            <Badge className={areaColors[evaluation.area as keyof typeof areaColors]}>
                              {areaLabels[evaluation.area as keyof typeof areaLabels]}
                            </Badge>
                            <Badge className="bg-green-100 text-green-800">Concluída</Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            {evaluation.teams.school} | Juiz: {evaluation.users.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            Concluída em {new Date(evaluation.completed_at).toLocaleString("pt-BR")}
                          </p>
                        </div>
                      </div>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/evaluations/${evaluation.id}`}>Ver Resultado</Link>
                      </Button>
                    </div>
                  ))}
                  {completedEvaluations.length > 10 && (
                    <p className="text-center text-gray-500 py-4">
                      E mais {completedEvaluations.length - 10} avaliações concluídas...
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Empty State */}
        {(!evaluations || evaluations.length === 0) && (
          <Card>
            <CardHeader>
              <CardTitle>Nenhuma Avaliação Encontrada</CardTitle>
              <CardDescription>Ainda não há avaliações atribuídas no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/admin/assignments/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeira Atribuição
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
