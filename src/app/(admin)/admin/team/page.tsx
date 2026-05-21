"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { MdPersonAdd, MdDelete } from "react-icons/md";

import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { userService } from "@/services/userService";

interface TeamMember {
  email: string;
  role: "koordinator" | "admin";
  invitedAt: string;
}

export default function TeamPage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"koordinator" | "admin">("koordinator");
  const [team, setTeam] = useState<TeamMember[]>([
    {
      email: "koordinator1@afet.example.com",
      role: "koordinator",
      invitedAt: new Date(Date.now() - 86400_000).toISOString(),
    },
    {
      email: "admin@afet.example.com",
      role: "admin",
      invitedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    },
  ]);
  const [inviting, setInviting] = useState(false);

  const onInvite = async () => {
    if (!email.includes("@")) {
      toast.error("Geçerli bir e-posta girin");
      return;
    }
    setInviting(true);
    try {
      await userService.invite(email, role);
      setTeam((t) => [
        { email, role, invitedAt: new Date().toISOString() },
        ...t,
      ]);
      setEmail("");
      toast.success("Davet gönderildi");
    } finally {
      setInviting(false);
    }
  };

  const onRemove = (em: string) => {
    setTeam((t) => t.filter((m) => m.email !== em));
    toast.success("Üye listeden çıkarıldı");
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Ekip Yönetimi</h1>
        <p className="text-sm text-gray-600">
          Koordinatör ve yöneticileri e-posta ile davet edin, rolleri yönetin.
        </p>
      </header>

      <Card title="Yeni Üye Davet Et">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Input
            label="E-posta"
            type="email"
            placeholder="ad@kurum.gov.tr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select
            label="Rol"
            value={role}
            onChange={(e) => setRole(e.target.value as "koordinator" | "admin")}
            options={[
              { value: "koordinator", label: "Koordinatör" },
              { value: "admin", label: "Yönetici" },
            ]}
          />
          <Button leftIcon={<MdPersonAdd />} onClick={onInvite} loading={inviting}>
            Davet Gönder
          </Button>
        </div>
      </Card>

      <Card title={`Ekip Üyeleri (${team.length})`}>
        <ul className="divide-y divide-gray-100">
          {team.map((m) => (
            <li key={m.email} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-gray-900">{m.email}</p>
                <p className="text-xs text-gray-500">
                  Davet edildi: {new Date(m.invitedAt).toLocaleDateString("tr-TR")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={m.role === "admin" ? "blue" : "yellow"}>
                  {m.role === "admin" ? "Yönetici" : "Koordinatör"}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`${m.email} adlı üyeyi çıkar`}
                  onClick={() => onRemove(m.email)}
                >
                  <MdDelete className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
