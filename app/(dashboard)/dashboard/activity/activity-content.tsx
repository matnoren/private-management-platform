"use client";

import { useState } from "react";
import useSWR from "swr";
import { useI18n } from "@/lib/i18n/context";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, LogIn, LogOut, Plus, Pencil, Trash2 } from "lucide-react";
import type { ActivityLog, User } from "@/lib/db/schema";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const actionIcons = {
  login: LogIn,
  logout: LogOut,
  create: Plus,
  update: Pencil,
  delete: Trash2,
};

const actionColors: Record<string, string> = {
  login: "bg-green-100 text-green-800 border-green-200",
  logout: "bg-slate-100 text-slate-700 border-slate-200",
  create: "bg-blue-100 text-blue-800 border-blue-200",
  update: "bg-amber-100 text-amber-800 border-amber-200",
  delete: "bg-red-100 text-red-800 border-red-200",
};

export function ActivityContent() {
  const { t, locale } = useI18n();
  const { data: activityData } = useSWR("/api/activity", fetcher);
  const { data: usersData } = useSWR("/api/users", fetcher);

  const logs: ActivityLog[] = activityData?.logs || [];
  const users: User[] = usersData?.users || [];

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");

  const filteredLogs = logs.filter((log) => {
    const user = users.find((u) => u.id === log.user_id);
    const userName = user?.name.toLowerCase() || "";
    const userEmail = user?.email.toLowerCase() || "";
    const searchLower = search.toLowerCase();

    const matchesSearch =
      userName.includes(searchLower) ||
      userEmail.includes(searchLower) ||
      log.details.toLowerCase().includes(searchLower);

    const matchesAction =
      actionFilter === "all" || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  const getUserInfo = (userId: number) => {
    const user = users.find((u) => u.id === userId);
    return user
      ? { name: user.name, email: user.email }
      : { name: "Unknown", email: "" };
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      login: t.activity.login,
      logout: t.activity.logout,
      create: t.activity.create,
      update: t.activity.update,
      delete: t.activity.delete,
    };
    return labels[action] || action;
  };

  const getEntityLabel = (entityType: string) => {
    const labels: Record<string, string> = {
      user: t.nav.users,
      record: t.nav.records,
      session: "Session",
    };
    return labels[entityType] || entityType;
  };

  if (!activityData) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-24 mt-2" />
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {t.activity.title}
        </h2>
        <p className="text-muted-foreground">
          {filteredLogs.length} {locale === "es" ? "registros" : "records"}
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t.common.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t.common.filter} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.common.all}</SelectItem>
            <SelectItem value="login">{t.activity.login}</SelectItem>
            <SelectItem value="logout">{t.activity.logout}</SelectItem>
            <SelectItem value="create">{t.activity.create}</SelectItem>
            <SelectItem value="update">{t.activity.update}</SelectItem>
            <SelectItem value="delete">{t.activity.delete}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.activity.action}</TableHead>
              <TableHead>{t.activity.user}</TableHead>
              <TableHead>{t.activity.entity}</TableHead>
              <TableHead>{t.activity.details}</TableHead>
              <TableHead>{t.activity.ipAddress}</TableHead>
              <TableHead>{t.activity.timestamp}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  {t.activity.noActivity}
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => {
                const Icon =
                  actionIcons[log.action as keyof typeof actionIcons] || Plus;
                const userInfo = getUserInfo(log.user_id);

                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${actionColors[log.action]} flex w-fit items-center gap-1`}
                      >
                        <Icon className="h-3 w-3" />
                        {getActionLabel(log.action)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{userInfo.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {userInfo.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {getEntityLabel(log.entity_type)}
                        {log.entity_id && ` #${log.entity_id}`}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {log.details}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {log.ip_address}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(log.created_at)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
