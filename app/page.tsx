import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Scorer para Torneio de Robótica   </h1>
            </div>
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/auth/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/register">Cadastrar</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 sm:text-6xl">Sistema de Avaliação</h2>
          <p className="mt-6 text-lg leading-8 text-gray-600 max-w-2xl mx-auto">
            Plataforma completa para gerenciamento e avaliação do torneio de robótica, com sistema de pontuação em tempo
            real e rankings dinâmicos.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button asChild size="lg">
              <Link href="/auth/register">Começar Agora</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/auth/login">Fazer Login</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900">Funcionalidades</h3>
          <p className="mt-4 text-lg text-gray-600">Tudo que você precisa para um torneio de robótica organizado</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-blue-600">Gerenciamento de Equipes</CardTitle>
              <CardDescription>Cadastro completo com identidade visual personalizada</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Cores e ícones personalizados</li>
                <li>• Informações da escola e categoria</li>
                <li>• Dados dos técnicos responsáveis</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-green-600">Sistema de Avaliação</CardTitle>
              <CardDescription>Avaliação estruturada por áreas e critérios</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Programação e lógica</li>
                <li>• Identidade visual da equipe</li>
                <li>• Pesquisa e inovação</li>
                <li>• Desempenho em campo</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-purple-600">Ranking em Tempo Real</CardTitle>
              <CardDescription>Acompanhe a classificação conforme as avaliações</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Pontuação ponderada</li>
                <li>• Critérios de desempate</li>
                <li>• Visualização por categoria</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Controle de Acesso</CardTitle>
              <CardDescription>Diferentes níveis de permissão por usuário</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Administradores</li>
                <li>• Juízes avaliadores</li>
                <li>• Leitores (visualização)</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-orange-600">Auditoria Completa</CardTitle>
              <CardDescription>Rastreamento de todas as ações no sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Log de alterações</li>
                <li>• Histórico de avaliações</li>
                <li>• Transparência total</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-teal-600">Relatórios Detalhados</CardTitle>
              <CardDescription>Exportação de dados e análises completas</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Relatórios por equipe</li>
                <li>• Análises estatísticas</li>
                <li>• Exportação em PDF</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white/80 backdrop-blur-sm border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>© 2025 Scorer para Torneio de Robótica. </p>
          </div>
        </div>
      </div>
    </div>
  )
}
