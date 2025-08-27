import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-red-50 to-pink-100">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Torneio de Robótica</h1>
            <p className="text-gray-600 mt-2">Sistema de Avaliação</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-red-600">Erro de Autenticação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {params?.error ? (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                  <strong>Erro:</strong> {params.error}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ocorreu um erro não especificado durante a autenticação.
                </p>
              )}
              <div className="space-y-2">
                <Button asChild className="w-full">
                  <Link href="/auth/login">Tentar Novamente</Link>
                </Button>
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/auth/register">Criar Nova Conta</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
