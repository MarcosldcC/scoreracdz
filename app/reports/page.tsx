import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { FileText, Download, TrendingUp, Users, Trophy, Clock } from "lucide-react"
import Link from "next/link"

// Mock data - replace with real data from Supabase
const mockStats = {
  totalTeams: 24,
  completedEvaluations: 156,
  pendingEvaluations: 32,
  totalJudges: 8,
  averageScore: 78.5,
  topScore: 95.2,
}

const mockTeamScores = [
  { name: "Robô Águia", score: 95.2, category: "FUNDAMENTAL_II" },
  { name: "Tech Lions", score: 92.8, category: "ENSINO_MEDIO" },
  { name: "Code Warriors", score: 89.5, category: "FUNDAMENTAL_II" },
  { name: "Cyber Falcons", score: 87.3, category: "ENSINO_MEDIO" },
  { name: "Digital Sharks", score: 85.1, category: "FUNDAMENTAL_I" },
]

const mockAreaScores = [
  { area: "Programação", average: 82.5, teams: 24 },
  { area: "Identidade", average: 78.2, teams: 24 },
  { area: "Pesquisa", average: 75.8, teams: 24 },
  { area: "Campo", average: 80.1, teams: 24 },
]

const mockCategoryDistribution = [
  { name: "Fundamental I", value: 8, color: "#3b82f6", percentage: 33 },
  { name: "Fundamental II", value: 10, color: "#10b981", percentage: 42 },
  { name: "Ensino Médio", value: 6, color: "#f59e0b", percentage: 25 },
]

export default function ReportsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Relatórios do Torneio</h1>
          <p className="text-muted-foreground">Análise completa dos dados e estatísticas</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Equipes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalTeams}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliações Completas</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.completedEvaluations}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliações Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.pendingEvaluations}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Juízes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalJudges}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pontuação Média</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.averageScore}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maior Pontuação</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.topScore}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Desempenho</TabsTrigger>
          <TabsTrigger value="progress">Progresso</TabsTrigger>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
          <TabsTrigger value="detailed">Detalhado</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top 5 Equipes</CardTitle>
                <CardDescription>Melhores pontuações gerais</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockTeamScores.map((team, index) => (
                  <div key={team.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{team.name}</p>
                        <p className="text-sm text-muted-foreground">{team.category.replace("_", " ")}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-lg font-bold">
                      {team.score}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pontuação por Área</CardTitle>
                <CardDescription>Média de pontuação em cada área de avaliação</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockAreaScores.map((area) => (
                  <div key={area.area} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{area.area}</span>
                      <span className="text-muted-foreground">{area.average}%</span>
                    </div>
                    <Progress value={area.average} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Progresso das Avaliações</CardTitle>
              <CardDescription>Status atual das avaliações</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progresso Geral</span>
                  <span>83%</span>
                </div>
                <Progress value={83} className="h-3" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-medium">Completas</span>
                  </div>
                  <p className="text-2xl font-bold text-green-600">{mockStats.completedEvaluations}</p>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="font-medium">Pendentes</span>
                  </div>
                  <p className="text-2xl font-bold text-orange-600">{mockStats.pendingEvaluations}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Categoria</CardTitle>
                <CardDescription>Número de equipes por categoria</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockCategoryDistribution.map((category) => (
                  <div key={category.name} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }}></div>
                        <span className="font-medium">{category.name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{category.value} equipes</span>
                    </div>
                    <Progress value={category.percentage} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Estatísticas por Categoria</CardTitle>
                <CardDescription>Resumo detalhado de cada categoria</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockCategoryDistribution.map((category) => (
                  <div key={category.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <Badge variant="secondary">{category.value} equipes</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Relatórios Disponíveis</CardTitle>
                <CardDescription>Acesse relatórios detalhados específicos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/reports/teams">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <FileText className="w-4 h-4 mr-2" />
                    Relatório Detalhado de Equipes
                  </Button>
                </Link>
                <Link href="/reports/export">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="w-4 h-4 mr-2" />
                    Exportação de Dados
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumo Executivo</CardTitle>
                <CardDescription>Principais insights do torneio</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100">Participação</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    24 equipes participantes distribuídas em 3 categorias
                  </p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <h4 className="font-semibold text-green-900 dark:text-green-100">Progresso</h4>
                  <p className="text-sm text-green-700 dark:text-green-300">83% das avaliações já foram concluídas</p>
                </div>
                <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
                  <h4 className="font-semibold text-orange-900 dark:text-orange-100">Desempenho</h4>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    Pontuação média de 78.5 pontos, com destaque para a área de Programação
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
