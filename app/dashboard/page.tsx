"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"

interface UserProfile {
  id: string
  name: string
  email: string
  role: "ADMIN" | "JUDGE" | "READER"
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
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

        if (authError) {
          console.error("[v0] Auth error:", authError)
          setError("Erro de autenticação")
          router.push("/auth/login")
          return
        }

        if (!user) {
          console.log("[v0] No user found, redirecting to login")
          router.push("/auth/login")
          return
        }

        console.log("[v0] User found:", user.id)

        try {
          const { data: profileData, error: profileError } = await supabase
            .from("users")
            .select("*")
            .eq("id", user.id)
            .single()

          if (profileError) {
            console.error("[v0] Profile error:", profileError)

            if (profileError.message?.includes("infinite recursion") || profileError.message?.includes("policy")) {
              console.log("[v0] RLS policy error detected, using fallback profile")
              const fallbackProfile: UserProfile = {
                id: user.id,
                name: user.user_metadata?.name || user.email?.split("@")[0] || "Usuário",
                email: user.email || "",
                role: "READER", // Default role
              }
              setProfile(fallbackProfile)
              return
            }

            setError("Erro ao carregar perfil")
            return
          }

          if (!profileData) {
            console.log("[v0] No profile found, creating fallback")
            const fallbackProfile: UserProfile = {
              id: user.id,
              name: user.user_metadata?.name || user.email?.split("@")[0] || "Usuário",
              email: user.email || "",
              role: "READER",
            }
            setProfile(fallbackProfile)
            return
          }

          console.log("[v0] Profile loaded:", profileData)
          setProfile(profileData)
        } catch (dbError) {
          console.error("[v0] Database error:", dbError)
          console.log("[v0] Using fallback profile due to database error")
          const fallbackProfile: UserProfile = {
            id: user.id,
            name: user.user_metadata?.name || user.email?.split("@")[0] || "Usuário",
            email: user.email || "",
            role: "READER",
          }
          setProfile(fallbackProfile)
        }
      } catch (err) {
        console.error("[v0] Dashboard error:", err)
        setError("Erro ao carregar dashboard")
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
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => router.push("/auth/login")}>Voltar ao Login</Button>
        </div>
      </div>
    )
  }

  if (!profile) {
    return null
  }

  const roleColors = {
    ADMIN: "bg-red-100 text-red-800",
    JUDGE: "bg-blue-100 text-blue-800",
    READER: "bg-green-100 text-green-800",
  }

  const roleLabels = {
    ADMIN: "Administrador",
    JUDGE: "Juiz",
    READER: "Leitor",
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push("/auth/login")
    } catch (err) {
      console.error("[v0] Logout error:", err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Sistema de Torneio de Robótica</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{profile.name}</p>
                <Badge className={roleColors[profile.role]}>{roleLabels[profile.role]}</Badge>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {profile.role === "READER" && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Aviso:</strong> Você está usando um perfil temporário. Entre em contato com o administrador para
              configurar suas permissões adequadas.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Admin Features */}
          {profile.role === "ADMIN" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Gerenciar Torneios</CardTitle>
                  <CardDescription>Criar e configurar torneios de robótica</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <a href="/admin/tournaments">Acessar Torneios</a>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Gerenciar Equipes</CardTitle>
                  <CardDescription>Cadastrar e organizar equipes participantes</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <a href="/teams">Acessar Equipes</a>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Configurar Critérios</CardTitle>
                  <CardDescription>Definir critérios de avaliação por área</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <a href="/admin/criteria">Configurar Critérios</a>
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {/* Judge Features */}
          {(profile.role === "JUDGE" || profile.role === "ADMIN") && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Minhas Avaliações</CardTitle>
                  <CardDescription>Avaliar equipes nas diferentes áreas</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <a href="/evaluations">Iniciar Avaliações</a>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Avaliações</CardTitle>
                  <CardDescription>Ver avaliações já realizadas</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <a href="/evaluations">Ver Histórico</a>
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {/* Reader Features - Available to all */}
          <Card>
            <CardHeader>
              <CardTitle>Ranking Geral</CardTitle>
              <CardDescription>Visualizar classificação das equipes</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <a href="/ranking">Ver Ranking</a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resultados por Área</CardTitle>
              <CardDescription>Pontuações detalhadas por categoria</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <a href="/ranking/details">Ver Resultados</a>
              </Button>
            </CardContent>
          </Card>

          {profile.role === "ADMIN" && (
            <Card>
              <CardHeader>
                <CardTitle>Relatórios</CardTitle>
                <CardDescription>Gerar relatórios completos do torneio</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full bg-transparent">
                  Gerar Relatórios
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Welcome Message */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Bem-vindo, {profile.name}!</CardTitle>
              <CardDescription>Você está logado como {roleLabels[profile.role]}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                {profile.role === "ADMIN" && (
                  <p>
                    Como administrador, você tem acesso completo ao sistema para gerenciar torneios, equipes e
                    configurações.
                  </p>
                )}
                {profile.role === "JUDGE" && (
                  <p>
                    Como juiz, você pode avaliar equipes nas diferentes áreas do torneio e acompanhar seus resultados.
                  </p>
                )}
                {profile.role === "READER" && (
                  <p>Como leitor, você pode visualizar os rankings e resultados do torneio em tempo real.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
