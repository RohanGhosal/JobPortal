import { useLocation, useParams, Navigate } from 'react-router-dom';
import JobForm from './JobForm';
export default function Edit() {
  const { id } = useParams();
  const location = useLocation();
  const editId = id ?? location.state?.id;
  return editId === undefined ? <Navigate to="/" replace /> : <JobForm editId={editId} />;
}
