"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ColorPicker } from "@/components/color-picker"
import { IconPicker } from "@/components/icon-picker"
import { TeamBadge } from "@/components/team-badge"
import Link from "next/link"

interface Tournament {
  id: string
  name: string
  status: string
}

interface TeamFormProps {
  tournaments: Tournament[]
  team?: any
  isEditing?: boolean
}

export function TeamForm({ tournaments, team, isEditing = false }: TeamFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)

  const [formData, setFormData] = useState({
    name: team?.name || "",
    school: team?.school || "",
    category: team?.category || "",
    primaryColor: team?.primary_color || "#3B82F6",
    secondaryColor: team?.secondary_color || "#1E40AF",
    iconName: team?.icon_name || "robot",
    coachName: team?.coach_name || "",
    coachEmail: team?.coach_email || "",
    coachPhone: team?.coach_phone || "",
    membersCount: team?.members_count || 1,
    tournamentId: team?.tournament_id || "",
  })

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      console.log("[v0] TeamForm - User found:", user?.id)
      setUser(user)
    }
    getUser()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      if (!user) {
        throw new Error("Usuário não autenticado")
      }

      const teamData = {
        name: formData.name,
        school: formData.school,
        category: formData.category,
        primary_color: formData.primaryColor,
        secondary_color: formData.secondaryColor,
        icon_name: formData.iconName,
        coach_name: formData.coachName,
        coach_email: formData.coachEmail,
        coach_phone: formData.coachPhone || null,
        members_count: formData.membersCount,
        tournament_id: formData.tournamentId,
        ...(isEditing ? {} : { created_by: user.id }),
      }

      console.log("[v0] TeamForm - Creating team with data:", teamData)

      if (isEditing && team) {
        const { error } = await supabase.from("teams").update(teamData).eq("id", team.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("teams").insert([teamData])

        if (error) throw error
      }

      router.push("/teams")
    } catch (error: any) {
      console.log("[v0] TeamForm - Error:", error.message)
      setError(error.message || "Erro ao salvar equipe")
    } finally {
      setIsLoading(false)
    }
  }

  if (!user && !isEditing) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informações Básicas</CardTitle>
          <CardDescription>Dados principais da equipe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Equipe *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Robôs do Futuro"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="school">Escola *</Label>
              <Input
                id="school"
                value={formData.school}
                onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                placeholder="Ex: Colégio Marista São José"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Categoria *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ELEMENTARY">Ensino Fundamental</SelectItem>
                  <SelectItem value="MIDDLE_SCHOOL">Ensino Médio</SelectItem>
                  <SelectItem value="HIGH_SCHOOL">Ensino Superior</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tournament">Torneio *</Label>
              <Select
                value={formData.tournamentId}
                onValueChange={(value) => setFormData({ ...formData, tournamentId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o torneio" />
                </SelectTrigger>
                <SelectContent>
                  {tournaments.map((tournament) => (
                    <SelectItem key={tournament.id} value={tournament.id}>
                      {tournament.name} ({tournament.status === "ACTIVE" ? "Ativo" : "Rascunho"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="members">Número de Membros *</Label>
            <Input
              id="members"
              type="number"
              min="1"
              max="10"
              value={formData.membersCount}
              onChange={(e) => setFormData({ ...formData, membersCount: Number.parseInt(e.target.value) || 1 })}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Identidade Visual</CardTitle>
          <CardDescription>Personalize as cores e ícone da equipe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ColorPicker
              label="Cor Primária *"
              value={formData.primaryColor}
              onChange={(color) => setFormData({ ...formData, primaryColor: color })}
            />

            <ColorPicker
              label="Cor Secundária"
              value={formData.secondaryColor}
              onChange={(color) => setFormData({ ...formData, secondaryColor: color })}
            />
          </div>

          <IconPicker
            label="Ícone da Equipe"
            value={formData.iconName}
            onChange={(icon) => setFormData({ ...formData, iconName: icon })}
          />

          <div className="space-y-2">
            <Label>Pré-visualização</Label>
            <div className="p-4 bg-gray-50 rounded-lg">
              <TeamBadge
                name={formData.name || "Nome da Equipe"}
                primaryColor={formData.primaryColor}
                secondaryColor={formData.secondaryColor}
                iconName={formData.iconName}
                size="lg"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dados do Técnico</CardTitle>
          <CardDescription>Informações do responsável pela equipe</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="coach-name">Nome do Técnico *</Label>
              <Input
                id="coach-name"
                value={formData.coachName}
                onChange={(e) => setFormData({ ...formData, coachName: e.target.value })}
                placeholder="Ex: Prof. João Silva"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="coach-email">Email do Técnico *</Label>
              <Input
                id="coach-email"
                type="email"
                value={formData.coachEmail}
                onChange={(e) => setFormData({ ...formData, coachEmail: e.target.value })}
                placeholder="Ex: joao.silva@escola.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="coach-phone">Telefone do Técnico</Label>
            <Input
              id="coach-phone"
              type="tel"
              value={formData.coachPhone}
              onChange={(e) => setFormData({ ...formData, coachPhone: e.target.value })}
              placeholder="Ex: (11) 99999-9999"
            />
          </div>
        </CardContent>
      </Card>

      {error && <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">{error}</div>}

      <div className="flex gap-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Salvando..." : isEditing ? "Atualizar Equipe" : "Cadastrar Equipe"}
        </Button>
        <Button asChild variant="outline" className="flex-1 bg-transparent">
          <Link href="/teams">Cancelar</Link>
        </Button>
      </div>
    </form>
  )
}
