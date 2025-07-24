
"use client";

import { useState, useEffect, useMemo } from 'react';
import { MoreHorizontal, PlusCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getUsers, User, deleteUser as deleteUserService, updateUser } from '@/services/userService';
import { sendPasswordResetEmail, updateUserStatus } from '@/ai/flows/user-actions';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


export default function AdminUsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'add' | 'edit' | 'delete'>('add');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('ativos');
  const [roleFilter, setRoleFilter] = useState('all');


  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Cliente' | 'Profissional' | 'Admin'>('Cliente');

  const { toast } = useToast();

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const usersData = await getUsers();
      setUsers(usersData);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast({ title: "Erro ao buscar usuários", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users
      .filter(user => {
        if (!user.status) return false; // Basic data integrity check
        const statusMatch = activeTab === 'ativos' ? user.status === 'Ativo' : user.status === 'Inativo';
        const roleMatch = roleFilter === 'all' || user.role === roleFilter;
        return statusMatch && roleMatch;
      });
  }, [users, activeTab, roleFilter]);


  const resetForm = () => {
    setSelectedUser(null);
    setName('');
    setEmail('');
    setRole('Cliente');
  }

  const openDialog = (mode: 'add' | 'edit' | 'delete', user?: User) => {
    setDialogMode(mode);
    if (user) {
      setSelectedUser(user);
      setName(user.name);
      setEmail(user.email);
      setRole(user.role);
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  }

  const handleSaveUser = async () => {
    if (!name || !email || !role) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    
    setIsActionLoading(true);
    try {
      if (dialogMode === 'add') {
         const response = await fetch('/api/create-user', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, email, password: Math.random().toString(36).slice(-8), role }),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.message);
        toast({ title: "Usuário Criado!", description: `Um e-mail de boas-vindas foi enviado para ${email}.` });
      } else if (dialogMode === 'edit' && selectedUser) {
        await updateUser(selectedUser.id, { name, role });
        toast({ title: "Usuário atualizado com sucesso!" });
      }
      await fetchUsers();
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      console.error("Error saving user:", error);
      toast({ title: "Erro ao salvar usuário", description: error.message, variant: "destructive" });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
      if (!selectedUser) return;
      setIsActionLoading(true);
      try {
          // Note: Deleting from Firestore only. Auth deletion needs a backend function.
          await deleteUserService(selectedUser.id);
          toast({ title: "Usuário Excluído!", description: `${selectedUser.name} foi removido(a) do banco de dados.` });
          await fetchUsers();
          setIsDialogOpen(false);
          resetForm();
      } catch (error: any) {
          console.error("Error deleting user:", error);
          toast({ title: "Erro ao excluir usuário", description: error.message, variant: "destructive" });
      } finally {
          setIsActionLoading(false);
      }
  };

   const handlePasswordReset = async () => {
    if (!selectedUser) return;
    setIsActionLoading(true);
    try {
      await sendPasswordResetEmail({ email: selectedUser.email });
      toast({ title: "E-mail de redefinição enviado!", description: `Um e-mail foi enviado para ${selectedUser.email}.` });
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Erro ao enviar e-mail", description: error.message, variant: "destructive" });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleToggleUserStatus = async (user: User) => {
    const newStatus = user.status === 'Ativo' ? 'Inativo' : 'Ativo';
    const actionText = newStatus === 'Inativo' ? 'inativar' : 'reativar';

    if (!window.confirm(`Tem certeza que deseja ${actionText} o usuário ${user.name}?`)) {
      return;
    }

    setIsActionLoading(true);
    try {
        await updateUserStatus(user.id, newStatus);
        toast({ title: "Status Alterado!", description: `O usuário ${user.name} foi ${actionText === 'inativar' ? 'inativado' : 'reativado'} com sucesso.` });
        await fetchUsers();
    } catch (error: any) {
        toast({ title: `Erro ao ${actionText}`, description: error.message, variant: "destructive" });
    } finally {
        setIsActionLoading(false);
    }
  };

  const renderTable = (data: User[]) => (
     <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Função</TableHead>
          <TableHead className="hidden md:table-cell">Status</TableHead>
          <TableHead>
            <span className="sr-only">Ações</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading && !users.length ? (
          <TableRow>
            <TableCell colSpan={4} className="text-center">
              <div className="flex justify-center items-center">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                Carregando usuários...
              </div>
            </TableCell>
          </TableRow>
        ) : data.length === 0 ? (
           <TableRow>
             <TableCell colSpan={4} className="text-center">
               Nenhum usuário encontrado para os filtros selecionados.
             </TableCell>
           </TableRow>
        ) : (
            data.map(user => (
            <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}<div className="text-sm text-muted-foreground md:hidden">{user.email}</div></TableCell>
                <TableCell>
                <Badge variant="outline">{user.role}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                <Badge variant={user.status === 'Ativo' ? 'default' : user.status === 'Pendente' ? 'secondary' : 'destructive'} 
                className={user.status === 'Ativo' ? 'bg-accent text-accent-foreground hover:bg-accent/80' : ''}>{user.status}</Badge>
                </TableCell>
                <TableCell>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost" disabled={isActionLoading}>
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Ações</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => openDialog('edit', user)}>Editar</DropdownMenuItem>
                    {user.status === 'Ativo' ? (
                        <DropdownMenuItem onClick={() => handleToggleUserStatus(user)}>Inativar</DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem onClick={() => handleToggleUserStatus(user)}>Reativar</DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="text-red-600" onClick={() => openDialog('delete', user)}>Excluir (DB)</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                </TableCell>
            </TableRow>
            ))
        )}
      </TableBody>
    </Table>
  )


  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Usuários</CardTitle>
                <CardDescription>Gerencie os clientes e profissionais da plataforma.</CardDescription>
            </div>
             <Button size="sm" className="gap-1" onClick={() => openDialog('add')}>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Adicionar Usuário
                </span>
            </Button>
        </div>
        <div className="flex items-center gap-4 pt-4">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="ativos">Ativos</TabsTrigger>
                    <TabsTrigger value="inativos">Inativos</TabsTrigger>
                </TabsList>
            </Tabs>
            <div className='w-48'>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrar por função" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Cliente">Clientes</SelectItem>
                  <SelectItem value="Profissional">Profissionais</SelectItem>
                  <SelectItem value="Admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        {renderTable(filteredUsers)}
      </CardContent>

       <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            {dialogMode === 'delete' && selectedUser ? (
                <>
                    <DialogHeader>
                        <DialogTitle>Confirmar Exclusão</DialogTitle>
                        <DialogDescription>
                            Tem certeza que deseja excluir o usuário <strong>{selectedUser.name}</strong>? Esta ação removerá o usuário do banco de dados, mas não da autenticação do Firebase.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                        <Button variant="destructive" onClick={handleDeleteUser} disabled={isActionLoading}>
                            {isActionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Excluir do DB
                        </Button>
                    </DialogFooter>
                </>
            ) : (
                 <>
                    <DialogHeader>
                        <DialogTitle>{dialogMode === 'add' ? 'Adicionar Novo Usuário' : 'Editar Usuário'}</DialogTitle>
                        <DialogDescription>
                            {dialogMode === 'add' ? 'Preencha os dados para criar um novo usuário. Um e-mail será enviado para que ele(a) defina a senha.' : `Editando informações de ${selectedUser?.name}`}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Nome</Label>
                            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">Email</Label>
                            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={dialogMode === 'edit'} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="role" className="text-right">Função</Label>
                            <Select value={role} onValueChange={(value: any) => setRole(value)}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Selecione a função" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Cliente">Cliente</SelectItem>
                                    <SelectItem value="Profissional">Profissional</SelectItem>
                                    <SelectItem value="Admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className='justify-between'>
                       <div>
                         {dialogMode === 'edit' && (
                            <Button variant="link" className="p-0 h-auto" onClick={handlePasswordReset} disabled={isActionLoading}>
                                {isActionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Enviar E-mail de Redefinição de Senha
                            </Button>
                         )}
                       </div>
                       <div>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                            <Button type="submit" onClick={handleSaveUser} disabled={isActionLoading} className='ml-2'>
                                {isActionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Salvar
                            </Button>
                       </div>
                    </DialogFooter>
                </>
            )}
          </DialogContent>
      </Dialog>
    </Card>
  );
}
