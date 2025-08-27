"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { Plus, ArrowLeft, Loader2, Target, Edit, Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Criteria {
  id: string
  name: string
  description: string
  area: string
  points: number
  tournament_id: string
  created_at: string
  tournaments: { name: string }
}

interface Tournament {
  id: string
  name: string
  status: string
}

export default function AdminCriteriaPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [criteria, setCriteria] = useState<Criteria[]>([])
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCriteria, setEditingCriteria] = useState<Criteria | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    area: "",
    points: 10,
    tournament_id: "",
  })
  const router = useRouter()
  const supabase = createClient()

  const areaLabels = {
    PROGRAMMING: "Programação",
    IDENTITY: "Identidade Visual",
    RESEARCH: "Pesquisa",
  }

  const areaColors = {
    PROGRAMMING: "bg-blue-100 text-blue-800",
    IDENTITY: "bg-purple-100 text-purple-800",
    RESEARCH: "bg-green-100 text-green-800",
  }

  useEffect(() => {
    async function loadData() {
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

        // Load tournaments and criteria
        const [tournamentsResult, criteriaResult] = await Promise.all([
          supabase.from("tournaments").select("id, name, status").order("created_at", { ascending: false }),
          supabase
            .from("criteria")
            .select(`
              *,
              tournaments (name)
            `)
            .order("created_at", { ascending: false }),
        ])

        if (tournamentsResult.error) {
          console.log("[v0] Tournaments error:", tournamentsResult.error.message)
        } else {
          setTournaments(tournamentsResult.data || [])
        }

        if (criteriaResult.error) {
          console.log("[v0] Criteria error:", criteriaResult.error.message)
          setError("Erro ao carregar critérios")
        } else {
          setCriteria(criteriaResult.data || [])
        }
      } catch (err) {
        console.log("[v0] General error:", err)
        setError("Erro ao carregar dados")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [router, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingCriteria) {
        // Update existing criteria
        const { error } = await supabase.from("criteria").update(formData).eq("id", editingCriteria.id)

        if (error) throw error
      } else {
        // Create new criteria
        const { error } = await supabase.from("criteria").insert([formData])

        if (error) throw error
      }

      // Reload criteria
      const { data: criteriaData } = await supabase
        .from("criteria")
        .select(`
          *,
          tournaments (name)
        `)
        .order("created_at", { ascending: false })

      setCriteria(criteriaData || [])
      setIsDialogOpen(false)
      setEditingCriteria(null)
      setFormData({
        name: "",
        description: "",
        area: "",
        points: 10,
        tournament_id: "",
      })
    } catch (err) {
      console.error("Error saving criteria:", err)
      setError("Erro ao salvar critério")
    }
  }

  const handleEdit = (criteria: Criteria) => {
    setEditingCriteria(criteria)
    setFormData({
      name: criteria.name,
      description: criteria.description,
      area: criteria.area,
      points: criteria.points || 10,
      tournament_id: criteria.tournament_id,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este critério?")) return

    try {
      const { error } = await supabase.from("criteria").delete().eq("id", id)

      if (error) throw error

      setCriteria(criteria.filter((c) => c.id !== id))
    } catch (err) {
      console.error("Error deleting criteria:", err)
      setError("Erro ao excluir critério")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando critérios...</p>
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
                <h1 className="text-3xl font-bold text-gray-900">Critérios de Avaliação</h1>
                <p className="text-gray-600">Configurar critérios por área de avaliação</p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setEditingCriteria(null)
                    setFormData({
                      name: "",
                      description: "",
                      area: "",
                      points: 10,
                      tournament_id: "",
                    })
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Critério
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingCriteria ? "Editar Critério" : "Novo Critério"}</DialogTitle>
                  <DialogDescription>
                    {editingCriteria ? "Edite as informações do critério" : "Adicione um novo critério de avaliação"}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nome do Critério</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Lógica de Programação"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Descreva o que será avaliado neste critério"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="area">Área de Avaliação</Label>
                    <Select value={formData.area} onValueChange={(value) => setFormData({ ...formData, area: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a área" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PROGRAMMING">Programação</SelectItem>
                        <SelectItem value="IDENTITY">Identidade Visual</SelectItem>
                        <SelectItem value="RESEARCH">Pesquisa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="tournament">Torneio</Label>
                    <Select
                      value={formData.tournament_id}
                      onValueChange={(value) => setFormData({ ...formData, tournament_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o torneio" />
                      </SelectTrigger>
                      <SelectContent>
                        {tournaments.map((tournament) => (
                          <SelectItem key={tournament.id} value={tournament.id}>
                            {tournament.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="points">Pontos (quando cumprido)</Label>
                    <Input
                      id="points"
                      type="number"
                      min="1"
                      max="100"
                      value={formData.points}
                      onChange={(e) => setFormData({ ...formData, points: Number.parseInt(e.target.value) })}
                      placeholder="10"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Pontos que a equipe ganha ao cumprir este critério</p>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">{editingCriteria ? "Salvar" : "Criar"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {Object.entries(areaLabels).map(([area, label]) => (
            <Card key={area}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{criteria.filter((c) => c.area === area).length}</div>
                <p className="text-xs text-muted-foreground">critérios</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Criteria List */}
        {criteria && criteria.length > 0 ? (
          <div className="space-y-6">
            {Object.entries(areaLabels).map(([area, label]) => {
              const areaCriteria = criteria.filter((c) => c.area === area)
              if (areaCriteria.length === 0) return null

              return (
                <Card key={area}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Badge className={areaColors[area as keyof typeof areaColors]}>{label}</Badge>
                      <span className="text-lg">{areaCriteria.length} critérios</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {areaCriteria.map((criterion) => (
                        <div key={criterion.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="space-y-1">
                            <h4 className="font-medium">{criterion.name}</h4>
                            {criterion.description && <p className="text-sm text-gray-600">{criterion.description}</p>}
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>Pontos: {criterion.points || 10}</span>
                              <span>Torneio: {criterion.tournaments?.name}</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(criterion)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDelete(criterion.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Nenhum Critério Cadastrado</CardTitle>
              <CardDescription>Ainda não há critérios de avaliação cadastrados no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Critério
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
