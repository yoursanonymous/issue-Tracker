import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import Comments from '../components/Comments';
import VoiceRecorder from '../components/VoiceRecorder';

function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['issue', id],
    queryFn: async () => {
      const { data } = await axios.get(`/api/issues/${id}`);
      return data;
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (updates) => {
      const { data } = await axios.put(`/api/issues/${id}`, updates);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['issue', id]);
    }
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      const { data } = await axios.post(`/api/issues/${id}/comments`, { content: comment });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['issue', id]);
      setComment('');
    }
  });

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!data) return null;

  const { issue, comments } = data;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800">{issue.title}</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={issue.status}
                onChange={(e) => updateMutation.mutate({ status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option>Open</option>
                <option>In-Progress</option>
                <option>Resolved</option>
                <option>Closed</option>
              </select>
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={issue.priority}
                onChange={(e) => updateMutation.mutate({ priority: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
            <p className="text-gray-600 whitespace-pre-wrap">{issue.description || 'No description provided.'}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Reporter:</span> {issue.reporterId?.name}
            </div>
            {issue.assigneeId && (
              <div>
                <span className="font-medium text-gray-700">Assignee:</span> {issue.assigneeId.name}
              </div>
            )}
            {issue.dueDate && (
              <div>
                <span className="font-medium text-gray-700">Due Date:</span> {new Date(issue.dueDate).toLocaleDateString()}
              </div>
            )}
          </div>

          {issue.labels && issue.labels.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-700 mb-2">Labels</h4>
              <div className="flex flex-wrap gap-2">
                {issue.labels.map((label, idx) => (
                  <span key={idx} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <VoiceRecorder issueId={id} />

        <Comments comments={comments} />

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Comment</h3>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 mb-4"
            rows="4"
            placeholder="Write a comment..."
          />
          <button
            onClick={() => commentMutation.mutate()}
            disabled={!comment.trim()}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Post Comment
          </button>
        </div>
      </main>
    </div>
  );
}

export default IssueDetail;


