"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Download, FileText, FileSpreadsheet, Calendar } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const exportOptions = [
  { id: "teams", label: "Dados das Equipes", description: "Informações básicas e identidade visual" },
  { id: "scores", label: "Pontuações", description: "Todas as pontuações por área e critério" },
  { id: "evaluations", label: "Avaliações", description: "Histórico completo de avaliações" },
  { id: "rankings", label: "Rankings", description: "Classificações por categoria" },
  { id: "judges", label: "Juízes", description: "Dados dos avaliadores e suas atribuições" },
  { id: "audit", label: "Log de Auditoria", description: "Histórico de todas as ações no sistema" },
]

export default function ExportPage() {
  const [selectedOptions, setSelectedOptions] = useState<string[]>(["teams", "scores"])
  const [format, setFormat] = useState("csv")
  const [dateRange, setDateRange] = useState("all")

  const handleOptionChange = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedOptions([...selectedOptions, optionId])
    } else {
      setSelectedOptions(selectedOptions.filter((id) => id !== optionId))
    }
  }

  const handleExport = () => {
    // Implement export logic here
    console.log("Exporting:", { selectedOptions, format, dateRange })
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/reports">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Exportação de Dados</h1>
          <p className="text-muted-foreground">Configure e exporte os dados do torneio</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Selecionar Dados</CardTitle>
              <CardDescription>Escolha quais informações deseja exportar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {exportOptions.map((option) => (
                <div key={option.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                  <Checkbox
                    id={option.id}
                    checked={selectedOptions.includes(option.id)}
                    onCheckedChange={(checked) => handleOptionChange(option.id, checked as boolean)}
                  />
                  <div className="flex-1">
                    <label htmlFor={option.id} className="font-medium cursor-pointer">
                      {option.label}
                    </label>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configurações de Exportação</CardTitle>
              <CardDescription>Defina o formato e período dos dados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Formato do Arquivo</label>
                  <Select value={format} onValueChange={setFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4" />
                          CSV (Excel)
                        </div>
                      </SelectItem>
                      <SelectItem value="pdf">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          PDF (Relatório)
                        </div>
                      </SelectItem>
                      <SelectItem value="json">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          JSON (Dados)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Período</label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os dados</SelectItem>
                      <SelectItem value="today">Hoje</SelectItem>
                      <SelectItem value="week">Última semana</SelectItem>
                      <SelectItem value="month">Último mês</SelectItem>
                      <SelectItem value="custom">Período personalizado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resumo da Exportação</CardTitle>
              <CardDescription>Dados que serão incluídos no arquivo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Itens selecionados:</span>
                <Badge>{selectedOptions.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Formato:</span>
                <Badge variant="outline">{format.toUpperCase()}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Período:</span>
                <Badge variant="outline">{dateRange === "all" ? "Completo" : dateRange}</Badge>
              </div>
              <div className="pt-4 border-t">
                <Button onClick={handleExport} className="w-full" disabled={selectedOptions.length === 0}>
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Dados
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Exportações Recentes</CardTitle>
              <CardDescription>Histórico de exportações realizadas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">Relatório Completo</div>
                  <div className="text-xs text-muted-foreground">15/01/2024 14:30</div>
                </div>
                <Badge variant="outline">PDF</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">Dados das Equipes</div>
                  <div className="text-xs text-muted-foreground">14/01/2024 09:15</div>
                </div>
                <Badge variant="outline">CSV</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">Pontuações</div>
                  <div className="text-xs text-muted-foreground">13/01/2024 16:45</div>
                </div>
                <Badge variant="outline">JSON</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 mt-0.5" />
                <div>
                  <p className="font-medium">Dados em tempo real</p>
                  <p>Os dados exportados refletem o estado atual do sistema</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 mt-0.5" />
                <div>
                  <p className="font-medium">Formatos suportados</p>
                  <p>CSV para análise, PDF para relatórios, JSON para integração</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
