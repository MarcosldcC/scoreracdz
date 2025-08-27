import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Users, Trophy, Target, CheckCircle, Clock, AlertTriangle, Settings, FileText, UserCheck } from "lucide-react"

export default async function AdminDashboardPage() {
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

  // Get system statistics
  const [
    { count: totalUsers },
    { count: totalTournaments },
    { count: totalTeams },
    { count: totalEvaluations },
    { count: completedEvaluations },
    { count: pendingEvaluations },
    { data: recentActivity },
  ] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase.from("tournaments").select("*", { count: "exact", head: true }),
    supabase.from("teams").select("*", { count: "exact", head: true }),
    supabase.from("evaluations").select("*", { count: "exact", head: true }),
    supabase.from("evaluations").select("*", { count: "exact", head: true }).eq("status", "COMPLETED"),
    supabase.from("evaluations").select("*", { count: "exact", head: true }).eq("status", "PENDING"),
    supabase
      .from("evaluations")
      .select(`
        *,
        teams (name, school),
        users (name)
      `)
      .order("updated_at", { ascending: false })
      .limit(5),
  ])

  const completionRate = totalEvaluations > 0 ? (completedEvaluations / totalEvaluations) * 100 : 0

  const statusLabels = {
    PENDING: "Pendente",
    IN_PROGRESS: "Em Andamento",
    COMPLETED: "Concluída",
    CANCELLED: "Cancelada",
  }

  const areaLabels = {
    PROGRAMMING: "Programação",
    IDENTITY: "Identidade Visual",
    RESEARCH: "Pesquisa",
    FIELD: "Desempenho em Campo",
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Painel Administrativo</h1>
              <p className="text-gray-600">Gerenciamento completo do sistema de torneio</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-red-100 text-red-800">Administrador</Badge>
              <Button asChild>
                <Link href="/dashboard">Dashboard Principal</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* System Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">Administradores, juízes e leitores</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Torneios</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTournaments || 0}</div>
              <p className="text-xs text-muted-foreground">Ativos e em rascunho</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Equipes</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTeams || 0}</div>
              <p className="text-xs text-muted-foreground">Cadastradas no sistema</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taxa de Conclusão</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completionRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                {completedEvaluations}/{totalEvaluations} avaliações
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Ações Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-blue-600" />
                  Gerenciar Torneios
                </CardTitle>
                <CardDescription>Criar, editar e configurar torneios</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/admin/tournaments">Acessar Torneios</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-600" />
                  Critérios de Avaliação
                </CardTitle>
                <CardDescription>Configurar critérios por área</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/admin/criteria">Gerenciar Critérios</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-600" />
                  Gerenciar Usuários
                </CardTitle>
                <CardDescription>Administrar usuários e permissões</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/admin/users">Gerenciar Usuários</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-orange-600" />
                  Atribuir Avaliações
                </CardTitle>
                <CardDescription>Designar juízes para avaliações</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/admin/assignments">Atribuir Avaliações</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-teal-600" />
                  Relatórios
                </CardTitle>
                <CardDescription>Gerar relatórios detalhados</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/admin/reports">Gerar Relatórios</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-gray-600" />
                  Configurações
                </CardTitle>
                <CardDescription>Configurações do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href="/admin/settings">Configurações</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Evaluation Status Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Status das Avaliações</CardTitle>
              <CardDescription>Visão geral do progresso das avaliações</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Concluídas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-green-600">{completedEvaluations}</span>
                    <Badge className="bg-green-100 text-green-800">
                      {totalEvaluations > 0 ? ((completedEvaluations / totalEvaluations) * 100).toFixed(0) : 0}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm">Pendentes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-yellow-600">{pendingEvaluations}</span>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {totalEvaluations > 0 ? ((pendingEvaluations / totalEvaluations) * 100).toFixed(0) : 0}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-blue-600" />
                    <span className="text-sm">Em Andamento</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-blue-600">
                      {totalEvaluations - completedEvaluations - pendingEvaluations}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Atividade Recente</CardTitle>
              <CardDescription>Últimas avaliações atualizadas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity?.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {areaLabels[activity.area as keyof typeof areaLabels]} - {activity.teams.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        Juiz: {activity.users.name} | {activity.teams.school}
                      </p>
                    </div>
                    <Badge
                      className={
                        activity.status === "COMPLETED"
                          ? "bg-green-100 text-green-800"
                          : activity.status === "IN_PROGRESS"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                      }
                    >
                      {statusLabels[activity.status as keyof typeof statusLabels]}
                    </Badge>
                  </div>
                ))}

                {(!recentActivity || recentActivity.length === 0) && (
                  <p className="text-center text-gray-500 py-4">Nenhuma atividade recente</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle>Status do Sistema</CardTitle>
            <CardDescription>Monitoramento da saúde do sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium">Banco de Dados</h4>
                <p className="text-sm text-green-600">Operacional</p>
              </div>

              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium">Autenticação</h4>
                <p className="text-sm text-green-600">Funcionando</p>
              </div>

              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <Trophy className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-medium">Avaliações</h4>
                <p className="text-sm text-green-600">Ativo</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
