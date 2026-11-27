"use client";

import { IAdminUser, UserRole } from "@/config/type-schemas";
import { USER_ROLES } from "@/config/data";
import { useUser } from "@/hooks/use-session";
import { useUserActions } from "@/hooks/use-admin-users";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import { Input } from "@/components/ui/input";

const labelOf = (role: UserRole) => {
  return (
    USER_ROLES.find((item) => {
      return item.value === role;
    })?.label ?? role
  );
};

const ROLE_HELP: Record<UserRole, string> = {
  customer: "Perderá el acceso a las páginas de administración de panel.",
  support: "Podrá ver y despachar todos los pedidos.",
  admin:
    "Tendrá control total: productos, categorías, usuarios y todos los pedidos.",
};

const UserActions = ({ user }: { user: IAdminUser }) => {
  const { user: me } = useUser();
  const { setRole, ban, unban } = useUserActions();
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);
  const [banOpen, setBanOpen] = useState(false);
  const [reason, setReason] = useState("");

  if (me?.id === user.id) {
    return <span className="text-muted-foreground text-xs">Tú</span>;
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <Select
        value={user.role}
        onValueChange={(value) => {
          const next = String(value) as UserRole;
          if (next !== user.role) setPendingRole(next);
        }}
      >
        <SelectTrigger size="sm" className="w-28">
          <SelectValue>{labelOf(user.role)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {USER_ROLES.map((item) => {
            return (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      {user.banned ? (
        <Button
          size="sm"
          variant="outline"
          disabled={unban.isPending}
          onClick={() => unban.mutate(user.id)}
        >
          Reactivar
        </Button>
      ) : (
        <Button
          size="sm"
          variant="destructive"
          onClick={() => setBanOpen(true)}
        >
          Suspender
        </Button>
      )}
      <ConfirmDialog
        open={pendingRole !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRole(null);
        }}
        title={`Cambiar el rol a ${pendingRole ? labelOf(pendingRole) : ""}`}
        description={`${user.name} (${user.email}). ${pendingRole ? ROLE_HELP[pendingRole] : ""}`}
        confirmLabel="Cambiar rol"
        pending={setRole.isPending}
        onConfirm={() => {
          if (!pendingRole) return;
          setRole.mutate(
            { id: user.id, role: pendingRole },
            { onSuccess: () => setPendingRole(null) },
          );
        }}
      />

      <ConfirmDialog
        open={banOpen}
        onOpenChange={setBanOpen}
        title="¿Suspender a este usuario?"
        description={`${user.name} (${user.email}) cerrará sesión en todos los dispositivos y no podrá ingresar. Sus pedidos se conservan.`}
        confirmLabel="Suspender usuario"
        destructive
        pending={ban.isPending}
        onConfirm={() => {
          ban.mutate(
            {
              id: user.id,
              reason: reason.trim() || undefined,
            },
            {
              onSuccess: () => {
                setBanOpen(false);
                setReason("");
              },
            },
          );
        }}
      >
        <Input
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Motivo (opcional, solo lo ve el personal)"
        />
      </ConfirmDialog>
    </div>
  );
};

export default UserActions;
