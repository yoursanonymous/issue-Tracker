import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import authStore from '../store/authStore';
import { ArrowLeft, Coffee } from 'lucide-react';

function MyDay() {
  const { user } = authStore();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];
  
  const [newEntry, setNewEntry] = useState({
    yesterday: '',
    today: '',
    blockers: ''
  });

  const { data: log } = useQuery({
    queryKey: ['dailyLog', today],
    queryFn: async () => {
      try {
        const { data } = await axios.get(`/api/daily-logs/${today}`);
        return data;
      } catch {
        return null;
      }
    }
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { data } = await axios.post('/api/daily-logs', {
        date: today,
        entries: log ? [...log.entries, newEntry] : [newEntry]
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['dailyLog', today]);
      setNewEntry({ yesterday: '', today: '', blockers: '' });
    }
  });

  const entries = log?.entries || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link 
            to="/dashboard" 
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <Coffee className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">My Day</h1>
          </div>
          <p className="text-gray-600 mt-2">{today}</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* New Entry Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Add Today's Update</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Yesterday I worked on:</label>
              <textarea
                value={newEntry.yesterday}
                onChange={(e) => setNewEntry({ ...newEntry, yesterday: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="3"
                placeholder="What did you work on yesterday?"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Today I plan to:</label>
              <textarea
                value={newEntry.today}
                onChange={(e) => setNewEntry({ ...newEntry, today: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="3"
                placeholder="What are you working on today?"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blockers:</label>
              <textarea
                value={newEntry.blockers}
                onChange={(e) => setNewEntry({ ...newEntry, blockers: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                rows="2"
                placeholder="Any blockers or dependencies?"
              />
            </div>
            
            <button
              onClick={() => saveMutation.mutate()}
              disabled={!newEntry.today.trim()}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Entry
            </button>
          </div>
        </div>

        {/* Existing Entries */}
        {entries.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Today's Entries</h2>
            {entries.map((entry, idx) => (
              <div key={idx} className="bg-white rounded-lg shadow-md p-6">
                {entry.yesterday && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-800 mb-2">Yesterday:</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{entry.yesterday}</p>
                  </div>
                )}
                {entry.today && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-800 mb-2">Today:</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{entry.today}</p>
                  </div>
                )}
                {entry.blockers && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Blockers:</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{entry.blockers}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {entries.length === 0 && (
          <div className="text-center py-12">
            <Coffee className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No entries yet. Add your first update above!</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default MyDay;


