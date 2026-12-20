import type { TR_Competition } from '@/types/users'

export const STATUS_LABEL: Record<TR_Competition['status'], string> = {
  scheduled: 'Bientôt', registration: 'Inscriptions ouvertes', upcoming: 'Inscriptions closes', 'in-progress': 'En cours', completed: 'Terminée', cancelled: 'Annulée',
}
export const STATUS_STYLE: Record<TR_Competition['status'], string> = {
  scheduled: 'bg-surface-2 text-muted', registration: 'bg-green-500/15 text-green-600 dark:text-green-400', upcoming: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  'in-progress': 'bg-brand/15 text-brand', completed: 'bg-surface-2 text-muted', cancelled: 'bg-red-500/15 text-red-500',
}

