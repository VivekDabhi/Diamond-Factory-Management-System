import { Navigate, useParams } from 'react-router-dom'

export default function EditDailyEntryPage() {
  const { id } = useParams<{ id: string }>()
  return <Navigate to={`/daily-entries/${id}`} replace />
}
