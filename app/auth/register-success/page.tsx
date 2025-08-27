import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function RegisterSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Torneio de Robótica</h1>
            <p className="text-gray-600 mt-2">Sistema de Avaliação</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-green-600">Cadastro Realizado!</CardTitle>
              <CardDescription>Verifique seu email para confirmar a conta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Você se cadastrou com sucesso! Verifique sua caixa de entrada e clique no link de confirmação para
                ativar sua conta.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-800">
                  <strong>Próximos passos:</strong>
                  <br />
                  1. Verifique seu email (incluindo spam)
                  <br />
                  2. Clique no link de confirmação
                  <br />
                  3. Faça login no sistema
                </p>
              </div>
              <Button asChild className="w-full">
                <Link href="/auth/login">Ir para Login</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
