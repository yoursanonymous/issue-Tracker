import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import KanbanBoard from '../components/KanbanBoard';

function ProjectBoard() {
  const { id } = useParams();
  const [statusFilter, setStatusFilter] = useState(null);

  const { data: project } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const { data } = await axios.get(`/api/projects/${id}`);
      return data;
    }
  });

  const { data: issues = [] } = useQuery({
    queryKey: ['issues', id, statusFilter],
    queryFn: async () => {
      const params = { projectId: id };
      if (statusFilter) params.status = statusFilter;
      const { data } = await axios.get('/api/issues', { params });
      return data;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-4">
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
          {project && (
            <h1 className="text-3xl font-bold text-gray-800">{project.name}</h1>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex gap-2">
          {['Open', 'In-Progress', 'Resolved', 'Closed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(statusFilter === status ? null : status)}
              className={`px-4 py-2 rounded-lg transition ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <KanbanBoard issues={issues} />
      </main>
    </div>
  );
}

export default ProjectBoard;


