import { PageSkeleton } from '@/components/ui/Spinner'

/** Affiché instantanément pendant le chargement d'une page de l'application : la navigation ne paraît jamais figée. */
export default function Loading() {
  return <PageSkeleton />
}
