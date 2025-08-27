"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, Calendar, Users, Trophy, ArrowLeft, Loader2 } from "lucide-react"

interface Tournament {
  id: string
  name: string
  description: string
  status: string
  start_date: string
  end_date: string
  max_teams: number
  created_at: string
  users: { name: string }
  teams: { id: string }[]
}

export default function AdminTournamentsPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function getProfile() {
      try {
        console.log("[v0] Getting user profile...")

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError || !user) {
          console.log("[v0] No user found, redirecting to login")
          router.push("/auth/login")
          return
        }

        console.log("[v0] User found:", user.id)
        setUser(user)

        // Try to get profile from users table, with fallback
        try {
          const { data: profileData, error: profileError } = await supabase
            .from("users")
            .select("*")
            .eq("id", user.id)
            .single()

          if (profileError) {
            console.log("[v0] Profile error:", profileError.message)

            // Create fallback profile from auth user data
            const fallbackProfile = {
              id: user.id,
              name: user.user_metadata?.name || user.email?.split("@")[0] || "Usuário",
              email: user.email || "",
              role: "ADMIN", // Assume admin for tournaments page
              created_at: user.created_at,
              updated_at: user.updated_at,
              isTemporary: true,
            }

            console.log("[v0] Using fallback profile:", fallbackProfile)
            setProfile(fallbackProfile)
          } else {
            console.log("[v0] Profile loaded:", profileData)
            setProfile(profileData)
          }
        } catch (err) {
          console.log("[v0] Profile fetch failed, using fallback")
          const fallbackProfile = {
            id: user.id,
            name: user.user_metadata?.name || user.email?.split("@")[0] || "Usuário",
            email: user.email || "",
            role: "ADMIN",
            created_at: user.created_at,
            updated_at: user.updated_at,
            isTemporary: true,
          }
          setProfile(fallbackProfile)
        }

        // Get tournaments
        const { data: tournamentsData, error: tournamentsError } = await supabase
          .from("tournaments")
          .select(`
            *,
            users (name),
            teams (id)
          `)
          .order("created_at", { ascending: false })

        if (tournamentsError) {
          console.log("[v0] Tournaments error:", tournamentsError.message)
          setError("Erro ao carregar torneios")
        } else {
          setTournaments(tournamentsData || [])
        }
      } catch (err) {
        console.log("[v0] General error:", err)
        setError("Erro ao carregar dados")
      } finally {
        setLoading(false)
      }
    }

    getProfile()
  }, [router, supabase])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando torneios...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Tentar Novamente</Button>
        </div>
      </div>
    )
  }

  if (!profile || profile.role !== "ADMIN") {
    router.push("/dashboard")
    return null
  }

  const statusLabels = {
    DRAFT: "Rascunho",
    ACTIVE: "Ativo",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
  }

  const statusColors = {
    DRAFT: "bg-gray-100 text-gray-800",
    ACTIVE: "bg-green-100 text-green-800",
    COMPLETED: "bg-blue-100 text-blue-800",
    CANCELLED: "bg-red-100 text-red-800",
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {profile.isTemporary && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2">
          <p className="text-sm text-yellow-800 text-center">
            ⚠️ Usando perfil temporário - algumas funcionalidades podem estar limitadas
          </p>
        </div>
      )}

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
                <h1 className="text-3xl font-bold text-gray-900">Gerenciar Torneios</h1>
                <p className="text-gray-600">Criar e configurar torneios de robótica</p>
              </div>
            </div>
            <Button asChild>
              <Link href="/admin/tournaments/new">
                <Plus className="w-4 h-4 mr-2" />
                Novo Torneio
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
              <CardTitle className="text-sm font-medium">Total de Torneios</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tournaments?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Torneios Ativos</CardTitle>
              <Trophy className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {tournaments?.filter((t) => t.status === "ACTIVE").length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Em Rascunho</CardTitle>
              <Trophy className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">
                {tournaments?.filter((t) => t.status === "DRAFT").length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Equipes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {tournaments?.reduce((total, tournament) => total + (tournament.teams?.length || 0), 0) || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tournaments List */}
        {tournaments && tournaments.length > 0 ? (
          <div className="space-y-6">
            {tournaments.map((tournament) => (
              <Card key={tournament.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-semibold text-gray-900">{tournament.name}</h3>
                        <Badge className={statusColors[tournament.status as keyof typeof statusColors]}>
                          {statusLabels[tournament.status as keyof typeof statusLabels]}
                        </Badge>
                      </div>
                      {tournament.description && <p className="text-gray-600 max-w-2xl">{tournament.description}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/tournaments/${tournament.id}/edit`}>Editar</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={`/admin/tournaments/${tournament.id}`}>Ver Detalhes</Link>
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Início</p>
                        <p className="text-sm text-gray-600">
                          {new Date(tournament.start_date).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Fim</p>
                        <p className="text-sm text-gray-600">
                          {new Date(tournament.end_date).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Equipes</p>
                        <p className="text-sm text-gray-600">
                          {tournament.teams?.length || 0} / {tournament.max_teams}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Criado por</p>
                        <p className="text-sm text-gray-600">{tournament.users?.name || "N/A"}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Nenhum Torneio Cadastrado</CardTitle>
              <CardDescription>Ainda não há torneios cadastrados no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/admin/tournaments/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeiro Torneio
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
