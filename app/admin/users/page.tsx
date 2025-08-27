import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, Users, UserCheck, Eye, ArrowLeft, Mail } from "lucide-react"

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) {
    redirect("/auth/login")
  }

  // Get user profile with role
  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single()

  if (!profile || profile.role !== "ADMIN") {
    redirect("/dashboard")
  }

  // Get all users
  const { data: users } = await supabase.from("users").select("*").order("created_at", { ascending: false })

  const roleLabels = {
    ADMIN: "Administrador",
    JUDGE: "Juiz",
    READER: "Leitor",
  }

  const roleColors = {
    ADMIN: "bg-red-100 text-red-800",
    JUDGE: "bg-blue-100 text-blue-800",
    READER: "bg-green-100 text-green-800",
  }

  const roleIcons = {
    ADMIN: UserCheck,
    JUDGE: Users,
    READER: Eye,
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
                <h1 className="text-3xl font-bold text-gray-900">Gerenciar Usuários</h1>
                <p className="text-gray-600">Administrar usuários e permissões do sistema</p>
              </div>
            </div>
            <Button asChild>
              <Link href="/admin/users/new">
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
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
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Administradores</CardTitle>
              <UserCheck className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {users?.filter((u) => u.role === "ADMIN").length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Juízes</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {users?.filter((u) => u.role === "JUDGE").length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Leitores</CardTitle>
              <Eye className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {users?.filter((u) => u.role === "READER").length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        {users && users.length > 0 ? (
          <div className="space-y-4">
            {users.map((userItem) => {
              const IconComponent = roleIcons[userItem.role as keyof typeof roleIcons]
              return (
                <Card key={userItem.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                          <IconComponent className="w-6 h-6 text-gray-600" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-gray-900">{userItem.name}</h3>
                            <Badge className={roleColors[userItem.role as keyof typeof roleColors]}>
                              {roleLabels[userItem.role as keyof typeof roleLabels]}
                            </Badge>
                            {userItem.id === user.id && (
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                                Você
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="w-4 h-4" />
                            <span>{userItem.email}</span>
                          </div>
                          <p className="text-xs text-gray-500">
                            Cadastrado em {new Date(userItem.created_at).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/users/${userItem.id}/edit`}>Editar</Link>
                        </Button>
                        <Button asChild size="sm">
                          <Link href={`/admin/users/${userItem.id}`}>Ver Detalhes</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Nenhum Usuário Encontrado</CardTitle>
              <CardDescription>Ainda não há usuários cadastrados no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/admin/users/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeiro Usuário
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
