"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import Link from "next/link"
import { Plus, Users, School, Trophy, Loader2 } from "lucide-react"

interface Team {
  id: string
  name: string
  school: string
  category: string
  members_count: number
  coach_name: string
  coach_email: string
  primary_color: string
  secondary_color: string
  icon_name: string
  created_by: string
  created_at: string
  tournaments?: {
    id: string
    name: string
    status: string
  }
}

export default function TeamsPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [teams, setTeams] = useState<Team[]>([])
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
              role: "JUDGE", // Default role for teams page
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
            role: "JUDGE",
            created_at: user.created_at,
            updated_at: user.updated_at,
            isTemporary: true,
          }
          setProfile(fallbackProfile)
        }

        // Get teams
        const { data: teamsData, error: teamsError } = await supabase
          .from("teams")
          .select(`
            *,
            tournaments (
              id,
              name,
              status
            )
          `)
          .order("created_at", { ascending: false })

        if (teamsError) {
          console.log("[v0] Teams error:", teamsError.message)
          setError("Erro ao carregar equipes")
        } else {
          setTeams(teamsData || [])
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
          <p className="text-gray-600">Carregando equipes...</p>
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

  if (!profile) {
    router.push("/auth/login")
    return null
  }

  const categoryLabels = {
    ELEMENTARY: "Fundamental",
    MIDDLE_SCHOOL: "Médio",
    HIGH_SCHOOL: "Superior",
  }

  const categoryColors = {
    ELEMENTARY: "bg-green-100 text-green-800",
    MIDDLE_SCHOOL: "bg-blue-100 text-blue-800",
    HIGH_SCHOOL: "bg-purple-100 text-purple-800",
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
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gerenciar Equipes</h1>
              <p className="text-gray-600">Cadastre e organize as equipes participantes</p>
            </div>
            <div className="flex items-center gap-4">
              <Button asChild>
                <Link href="/dashboard">Voltar ao Dashboard</Link>
              </Button>
              {(profile.role === "ADMIN" || profile.role === "JUDGE") && (
                <Button asChild>
                  <Link href="/teams/new">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Equipe
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Equipes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teams?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Escolas Participantes</CardTitle>
              <School className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{new Set(teams?.map((team) => team.school)).size || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Torneios Ativos</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {teams?.filter((team) => team.tournaments?.status === "ACTIVE").length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Teams Grid */}
        {teams && teams.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => (
              <Card key={team.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <TeamBadge
                        name={team.name}
                        primaryColor={team.primary_color}
                        secondaryColor={team.secondary_color}
                        iconName={team.icon_name}
                        size="lg"
                      />
                      <Badge className={categoryColors[team.category as keyof typeof categoryColors]}>
                        {categoryLabels[team.category as keyof typeof categoryLabels]}
                      </Badge>
                    </div>
                    {(profile.role === "ADMIN" || team.created_by === user?.id) && (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/teams/${team.id}/edit`}>Editar</Link>
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{team.school}</p>
                    <p className="text-sm text-gray-600">
                      {team.members_count} {team.members_count === 1 ? "membro" : "membros"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700">Técnico:</p>
                    <p className="text-sm text-gray-600">{team.coach_name}</p>
                    <p className="text-sm text-gray-500">{team.coach_email}</p>
                  </div>

                  {team.tournaments && (
                    <div>
                      <p className="text-sm font-medium text-gray-700">Torneio:</p>
                      <p className="text-sm text-gray-600">{team.tournaments.name}</p>
                      <Badge
                        variant={team.tournaments.status === "ACTIVE" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {team.tournaments.status === "ACTIVE" ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href={`/teams/${team.id}`}>Ver Detalhes</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Nenhuma Equipe Cadastrada</CardTitle>
              <CardDescription>Ainda não há equipes cadastradas no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              {(profile.role === "ADMIN" || profile.role === "JUDGE") && (
                <Button asChild>
                  <Link href="/teams/new">
                    <Plus className="w-4 h-4 mr-2" />
                    Cadastrar Primeira Equipe
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
