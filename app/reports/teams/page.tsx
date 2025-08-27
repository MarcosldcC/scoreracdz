import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Download, Trophy, TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"
import { TeamBadge } from "@/components/team-badge"

// Mock data - replace with real data from Supabase
const mockTeamReports = [
  {
    id: 1,
    name: "Robô Águia",
    category: "FUNDAMENTAL_II",
    primaryColor: "#3b82f6",
    secondaryColor: "#1e40af",
    icon: "zap",
    totalScore: 95.2,
    rank: 1,
    evaluationsCompleted: 4,
    evaluationsTotal: 4,
    scores: {
      programming: 98.5,
      identity: 92.0,
      research: 94.8,
      field: 95.5,
    },
    trend: "up",
  },
  {
    id: 2,
    name: "Tech Lions",
    category: "ENSINO_MEDIO",
    primaryColor: "#10b981",
    secondaryColor: "#047857",
    icon: "cpu",
    totalScore: 92.8,
    rank: 2,
    evaluationsCompleted: 4,
    evaluationsTotal: 4,
    scores: {
      programming: 95.0,
      identity: 88.5,
      research: 92.0,
      field: 95.8,
    },
    trend: "up",
  },
  {
    id: 3,
    name: "Code Warriors",
    category: "FUNDAMENTAL_II",
    primaryColor: "#f59e0b",
    secondaryColor: "#d97706",
    icon: "shield",
    totalScore: 89.5,
    rank: 3,
    evaluationsCompleted: 3,
    evaluationsTotal: 4,
    scores: {
      programming: 92.0,
      identity: 85.5,
      research: 88.0,
      field: 92.5,
    },
    trend: "stable",
  },
  {
    id: 4,
    name: "Cyber Falcons",
    category: "ENSINO_MEDIO",
    primaryColor: "#ef4444",
    secondaryColor: "#dc2626",
    icon: "rocket",
    totalScore: 87.3,
    rank: 4,
    evaluationsCompleted: 4,
    evaluationsTotal: 4,
    scores: {
      programming: 89.0,
      identity: 84.5,
      research: 87.8,
      field: 88.0,
    },
    trend: "down",
  },
]

export default function TeamReportsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/reports">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Relatório Detalhado de Equipes</h1>
            <p className="text-muted-foreground">Análise completa do desempenho de cada equipe</p>
          </div>
        </div>
        <Button>
          <Download className="w-4 h-4 mr-2" />
          Exportar Relatório
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Equipes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTeamReports.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avaliações Completas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockTeamReports.reduce((acc, team) => acc + team.evaluationsCompleted, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pontuação Média</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(mockTeamReports.reduce((acc, team) => acc + team.totalScore, 0) / mockTeamReports.length).toFixed(1)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Melhor Pontuação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.max(...mockTeamReports.map((team) => team.totalScore)).toFixed(1)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Desempenho Detalhado das Equipes</CardTitle>
          <CardDescription>Pontuações por área e progresso das avaliações</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Equipe</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Rank</TableHead>
                <TableHead>Pontuação Total</TableHead>
                <TableHead>Programação</TableHead>
                <TableHead>Identidade</TableHead>
                <TableHead>Pesquisa</TableHead>
                <TableHead>Campo</TableHead>
                <TableHead>Progresso</TableHead>
                <TableHead>Tendência</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTeamReports.map((team) => (
                <TableRow key={team.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <TeamBadge
                        name={team.name}
                        primaryColor={team.primaryColor}
                        secondaryColor={team.secondaryColor}
                        icon={team.icon}
                        size="sm"
                      />
                      <span className="font-medium">{team.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{team.category.replace("_", " ")}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {team.rank <= 3 && <Trophy className="w-4 h-4 text-yellow-500" />}
                      <span className="font-bold">#{team.rank}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-bold text-lg">{team.totalScore}</span>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="font-medium">{team.scores.programming}</div>
                      <Progress value={team.scores.programming} className="w-16 h-2 mt-1" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="font-medium">{team.scores.identity}</div>
                      <Progress value={team.scores.identity} className="w-16 h-2 mt-1" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="font-medium">{team.scores.research}</div>
                      <Progress value={team.scores.research} className="w-16 h-2 mt-1" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="font-medium">{team.scores.field}</div>
                      <Progress value={team.scores.field} className="w-16 h-2 mt-1" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">
                      <div className="text-sm font-medium">
                        {team.evaluationsCompleted}/{team.evaluationsTotal}
                      </div>
                      <Progress
                        value={(team.evaluationsCompleted / team.evaluationsTotal) * 100}
                        className="w-16 h-2 mt-1"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center">
                      {team.trend === "up" && <TrendingUp className="w-4 h-4 text-green-500" />}
                      {team.trend === "down" && <TrendingDown className="w-4 h-4 text-red-500" />}
                      {team.trend === "stable" && <div className="w-4 h-0.5 bg-gray-400" />}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Análise por Categoria</CardTitle>
            <CardDescription>Desempenho médio por categoria de ensino</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Fundamental I</h4>
                <Badge>0 equipes</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Nenhuma equipe cadastrada nesta categoria</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Fundamental II</h4>
                <Badge>2 equipes</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Pontuação média: 92.4 pontos</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Ensino Médio</h4>
                <Badge>2 equipes</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Pontuação média: 90.1 pontos</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Insights e Recomendações</CardTitle>
            <CardDescription>Análise dos dados e sugestões</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <h4 className="font-semibold text-green-900 dark:text-green-100">Destaque</h4>
              <p className="text-sm text-green-700 dark:text-green-300">
                Equipe "Robô Águia" lidera com excelente desempenho em todas as áreas
              </p>
            </div>
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100">Observação</h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Área de Programação apresenta as melhores pontuações médias
              </p>
            </div>
            <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
              <h4 className="font-semibold text-orange-900 dark:text-orange-100">Atenção</h4>
              <p className="text-sm text-orange-700 dark:text-orange-300">
                Uma equipe ainda possui avaliações pendentes
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
