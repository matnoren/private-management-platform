'use client';

import { useI18n } from '@/lib/i18n/context';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Record } from '@/lib/db/schema';
import type { SafeUser } from '@/lib/auth';

interface RecordDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: Record | null;
  users: SafeUser[];
}

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
};

const priorityColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-700 border-slate-200',
  medium: 'bg-orange-100 text-orange-700 border-orange-200',
  high: 'bg-red-100 text-red-700 border-red-200',
};

export function RecordDetailDialog({
  open,
  onOpenChange,
  record,
  users,
}: RecordDetailDialogProps) {
  const { t, locale } = useI18n();

  if (!record) return null;

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  const getUserName = (userId: number | null) => {
    if (!userId) return t.records.unassigned;
    const user = users.find((u) => u.id === userId);
    return user?.name || t.records.unassigned;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: t.records.pending,
      in_progress: t.records.inProgress,
      completed: t.records.completed,
      cancelled: t.records.cancelled,
    };
    return labels[status] || status;
  };

  const getPriorityLabel = (priority: string) => {
    const labels: Record<string, string> = {
      low: t.records.low,
      medium: t.records.medium,
      high: t.records.high,
    };
    return labels[priority] || priority;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">{record.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={statusColors[record.status]}>
              {getStatusLabel(record.status)}
            </Badge>
            <Badge variant="outline" className={priorityColors[record.priority]}>
              {getPriorityLabel(record.priority)}
            </Badge>
          </div>

          {record.description && (
            <div>
              <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                {t.records.description}
              </h4>
              <p className="text-sm whitespace-pre-wrap">{record.description}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                {t.records.assignedTo}
              </h4>
              <p className="text-sm">{getUserName(record.assigned_to)}</p>
            </div>
            <div>
              <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                {t.records.createdBy}
              </h4>
              <p className="text-sm">{getUserName(record.created_by)}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                {t.records.createdAt}
              </h4>
              <p className="text-sm">{formatDate(record.created_at)}</p>
            </div>
            <div>
              <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                {t.records.updatedAt}
              </h4>
              <p className="text-sm">{formatDate(record.updated_at)}</p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground border-t pt-4">
            ID: {record.id}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
