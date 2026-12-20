'use client'

import { useParams } from 'next/navigation'
import DuelRoom from '@/components/DuelRoom'

export default function DuelByIdPage() {
  const { id } = useParams<{ id: string }>()
  return <DuelRoom id={id} />
}
