"use client";

import Link from "next/link";
import useSWR from "swr";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n/context";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  FileText,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  ArrowRight,
  Circle,
} from "lucide-react";
import type { ActivityLog } from "@/lib/db/schema";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const actionLabels: Record<string, { es: string; en: string }> = {
  login: { es: "Inicio de sesión", en: "Login" },
  logout: { es: "Cierre de sesión", en: "Logout" },
  create: { es: "Creación", en: "Create" },
  update: { es: "Actualización", en: "Update" },
  delete: { es: "Eliminación", en: "Delete" },
};

export function DashboardContent() {
  const { user } = useAuth();
  const { t, locale } = useI18n();
  const isAdmin = user?.role === "admin";

  const { data: statsData } = useSWR("/api/stats", fetcher);
  const { data: activityData } = useSWR(
    isAdmin ? "/api/activity" : null,
    fetcher
  );
  const { data: usersData } = useSWR(isAdmin ? "/api/users" : null, fetcher);

  const stats = statsData || {
    totalUsers: 0,
    activeUsers: 0,
    totalRecords: 0,
    pendingRecords: 0,
    inProgressRecords: 0,
    completedRecords: 0,
    recentActivity: 0,
  };

  const recentLogs: ActivityLog[] = activityData?.logs || [];
  const users = usersData?.users || [];

  const getUserName = (userId: number) => {
    const foundUser = users.find((u: { id: number }) => u.id === userId);
    return foundUser?.name || "Unknown";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {t.dashboard.title}
          </h2>
          <p className="text-muted-foreground">
            {t.dashboard.systemStatus}:{" "}
            <span className="text-green-600">{t.dashboard.online}</span>
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isAdmin && (
          <StatsCard
            title={t.dashboard.totalUsers}
            value={statsData ? stats.totalUsers : undefined}
            icon={Users}
            description={
              statsData
                ? `${stats.activeUsers} ${t.users.active.toLowerCase()}`
                : undefined
            }
          />
        )}
        <StatsCard
          title={t.dashboard.totalRecords}
          value={statsData ? stats.totalRecords : undefined}
          icon={FileText}
        />
        <StatsCard
          title={t.dashboard.pendingRecords}
          value={statsData ? stats.pendingRecords : undefined}
          icon={AlertCircle}
        />
        <StatsCard
          title={t.dashboard.inProgressRecords}
          value={statsData ? stats.inProgressRecords : undefined}
          icon={Clock}
        />
        <StatsCard
          title={t.dashboard.completedRecords}
          value={statsData ? stats.completedRecords : undefined}
          icon={CheckCircle}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {t.dashboard.quickActions}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              asChild
              className="w-full justify-start bg-transparent"
              variant="outline"
            >
              <Link href="/dashboard/records?action=new">
                <Plus className="mr-2 h-4 w-4" />
                {t.records.newRecord}
              </Link>
            </Button>
            {isAdmin && (
              <Button
                asChild
                className="w-full justify-start bg-transparent"
                variant="outline"
              >
                <Link href="/dashboard/users?action=new">
                  <Plus className="mr-2 h-4 w-4" />
                  {t.users.newUser}
                </Link>
              </Button>
            )}
            <Button
              asChild
              className="w-full justify-start bg-transparent"
              variant="outline"
            >
              <Link href="/dashboard/records">
                <FileText className="mr-2 h-4 w-4" />
                {t.records.title}
                <ArrowRight className="ml-auto h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        {isAdmin && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">
                {t.dashboard.recentActivity}
              </CardTitle>
              <Badge variant="secondary">
                <Activity className="mr-1 h-3 w-3" />
                {stats.recentActivity} {t.dashboard.todayActivity.toLowerCase()}
              </Badge>
            </CardHeader>
            <CardContent>
              {!activityData ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : recentLogs.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  {t.dashboard.noRecentActivity}
                </p>
              ) : (
                <div className="space-y-3">
                  {recentLogs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center gap-3 rounded-lg border border-border p-3"
                    >
                      <Circle className="h-2 w-2 fill-primary text-primary" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {getUserName(log.user_id)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {actionLabels[log.action]?.[locale] || log.action} -{" "}
                          {log.entity_type}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
