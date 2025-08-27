"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { TeamBadge } from "@/components/team-badge"
import { SliderPercent } from "@/components/slider-percent"
import { Timer } from "@/components/timer"
import Link from "next/link"
import { Save, Send, ArrowLeft } from "lucide-react"

interface EvaluationFormProps {
  evaluation: any
  criteria: any[]
  existingScores: any[]
}

export function EvaluationForm({ evaluation, criteria, existingScores }: EvaluationFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasStarted, setHasStarted] = useState(evaluation.status !== "PENDING")

  // Form state
  const [scores, setScores] = useState<Record<string, number>>({})
  const [comments, setComments] = useState<Record<string, string>>({})
  const [generalNotes, setGeneralNotes] = useState(evaluation.notes || "")

  // Initialize scores and comments from existing data
  useEffect(() => {
    const initialScores: Record<string, number> = {}
    const initialComments: Record<string, string> = {}

    existingScores.forEach((score) => {
      initialScores[score.criteria_id] = score.score
      initialComments[score.criteria_id] = score.comments || ""
    })

    setScores(initialScores)
    setComments(initialComments)
  }, [existingScores])

  const areaLabels = {
    PROGRAMMING: "Programação",
    IDENTITY: "Identidade Visual",
    RESEARCH: "Pesquisa",
    FIELD: "Desempenho em Campo",
  }

  const categoryLabels = {
    ELEMENTARY: "Fundamental",
    MIDDLE_SCHOOL: "Médio",
    HIGH_SCHOOL: "Superior",
  }

  const handleStartEvaluation = async () => {
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("evaluations")
        .update({
          status: "IN_PROGRESS",
          started_at: new Date().toISOString(),
        })
        .eq("id", evaluation.id)

      if (error) throw error

      setHasStarted(true)
    } catch (error: any) {
      setError(error.message || "Erro ao iniciar avaliação")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveProgress = async () => {
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      // Update evaluation notes
      const { error: evalError } = await supabase
        .from("evaluations")
        .update({ notes: generalNotes })
        .eq("id", evaluation.id)

      if (evalError) throw evalError

      // Upsert scores
      const scoreUpdates = criteria.map((criterion) => ({
        evaluation_id: evaluation.id,
        criteria_id: criterion.id,
        score: scores[criterion.id] || 0,
        comments: comments[criterion.id] || null,
      }))

      const { error: scoresError } = await supabase.from("scores").upsert(scoreUpdates, {
        onConflict: "evaluation_id,criteria_id",
      })

      if (scoresError) throw scoresError

      // Show success message (you could add a toast here)
      console.log("Progresso salvo com sucesso!")
    } catch (error: any) {
      setError(error.message || "Erro ao salvar progresso")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCompleteEvaluation = async () => {
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      // First save all scores
      await handleSaveProgress()

      // Then mark evaluation as completed
      const { error } = await supabase
        .from("evaluations")
        .update({
          status: "COMPLETED",
          completed_at: new Date().toISOString(),
          notes: generalNotes,
        })
        .eq("id", evaluation.id)

      if (error) throw error

      router.push("/evaluations")
    } catch (error: any) {
      setError(error.message || "Erro ao finalizar avaliação")
    } finally {
      setIsLoading(false)
    }
  }

  const calculateTotalScore = () => {
    return criteria.reduce((total, criterion) => {
      const score = scores[criterion.id] || 0
      const weightedScore = (score / criterion.max_score) * criterion.weight * 100
      return total + weightedScore
    }, 0)
  }

  const isComplete = criteria.every((criterion) => scores[criterion.id] !== undefined && scores[criterion.id] >= 0)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/evaluations">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">Avaliação de Equipe</h1>
            <p className="text-gray-600">
              {areaLabels[evaluation.area as keyof typeof areaLabels]} - {evaluation.teams.name}
            </p>
          </div>
        </div>

        {/* Team Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <TeamBadge
                  name={evaluation.teams.name}
                  primaryColor={evaluation.teams.primary_color}
                  secondaryColor={evaluation.teams.secondary_color}
                  iconName={evaluation.teams.icon_name}
                  size="lg"
                />
                <div className="flex gap-2">
                  <Badge variant="outline">{evaluation.teams.school}</Badge>
                  <Badge variant="outline">
                    {categoryLabels[evaluation.teams.category as keyof typeof categoryLabels]}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Pontuação Total</p>
                <p className="text-2xl font-bold text-blue-600">{calculateTotalScore().toFixed(1)}</p>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Timer */}
      {hasStarted && evaluation.status !== "COMPLETED" && (
        <div className="mb-8">
          <Timer
            initialMinutes={30}
            autoStart={evaluation.status === "IN_PROGRESS"}
            onTimeUp={() => console.log("Tempo esgotado!")}
          />
        </div>
      )}

      {/* Start Evaluation */}
      {!hasStarted && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Iniciar Avaliação</CardTitle>
            <CardDescription>Clique no botão abaixo para iniciar a avaliação desta equipe.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleStartEvaluation} disabled={isLoading} className="w-full">
              {isLoading ? "Iniciando..." : "Iniciar Avaliação"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Evaluation Form */}
      {hasStarted && (
        <div className="space-y-6">
          {/* Criteria Evaluation */}
          <Card>
            <CardHeader>
              <CardTitle>Critérios de Avaliação</CardTitle>
              <CardDescription>
                Avalie cada critério de acordo com o desempenho da equipe na área de{" "}
                {areaLabels[evaluation.area as keyof typeof areaLabels]}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {criteria.map((criterion) => (
                <div key={criterion.id} className="space-y-4 p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{criterion.name}</h4>
                    {criterion.description && <p className="text-sm text-gray-600 mt-1">{criterion.description}</p>}
                    <p className="text-xs text-gray-500 mt-1">
                      Peso: {criterion.weight} | Pontuação máxima: {criterion.max_score}
                    </p>
                  </div>

                  <SliderPercent
                    label="Pontuação"
                    value={scores[criterion.id] || 0}
                    onChange={(value) => setScores({ ...scores, [criterion.id]: value })}
                    maxValue={criterion.max_score}
                    disabled={evaluation.status === "COMPLETED"}
                  />

                  <div className="space-y-2">
                    <Label htmlFor={`comment-${criterion.id}`}>Comentários (opcional)</Label>
                    <Textarea
                      id={`comment-${criterion.id}`}
                      value={comments[criterion.id] || ""}
                      onChange={(e) => setComments({ ...comments, [criterion.id]: e.target.value })}
                      placeholder="Adicione comentários específicos sobre este critério..."
                      disabled={evaluation.status === "COMPLETED"}
                      rows={3}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* General Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Observações Gerais</CardTitle>
              <CardDescription>Adicione comentários gerais sobre a avaliação da equipe.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Observações gerais sobre o desempenho da equipe..."
                disabled={evaluation.status === "COMPLETED"}
                rows={4}
              />
            </CardContent>
          </Card>

          {error && <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">{error}</div>}

          {/* Action Buttons */}
          {evaluation.status !== "COMPLETED" && (
            <div className="flex gap-4">
              <Button
                onClick={handleSaveProgress}
                disabled={isLoading}
                variant="outline"
                className="flex-1 bg-transparent"
              >
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? "Salvando..." : "Salvar Progresso"}
              </Button>
              <Button onClick={handleCompleteEvaluation} disabled={isLoading || !isComplete} className="flex-1">
                <Send className="w-4 h-4 mr-2" />
                {isLoading ? "Finalizando..." : "Finalizar Avaliação"}
              </Button>
            </div>
          )}

          {evaluation.status === "COMPLETED" && (
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <p className="text-green-800 font-medium">✅ Avaliação concluída com sucesso!</p>
                <p className="text-green-700 text-sm mt-1">
                  Esta avaliação foi finalizada em{" "}
                  {evaluation.completed_at
                    ? new Date(evaluation.completed_at).toLocaleString("pt-BR")
                    : "data não disponível"}
                  .
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
