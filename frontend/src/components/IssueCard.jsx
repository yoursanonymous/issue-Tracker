import { useNavigate } from 'react-router-dom';

const priorityColors = {
  Low: 'bg-green-100 text-green-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  High: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800'
};

function IssueCard({ issue }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/issues/${issue._id}`)}
      className="bg-white rounded-lg shadow-sm p-4 cursor-pointer hover:shadow-md transition"
    >
      <h4 className="font-semibold text-gray-800 mb-2 truncate">{issue.title}</h4>
      
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[issue.priority] || priorityColors.Medium}`}>
          {issue.priority}
        </span>
      </div>
      
      {issue.assigneeId && (
        <div className="text-sm text-gray-600">
          Assignee: {issue.assigneeId.name}
        </div>
      )}
      
      {issue.dueDate && (
        <div className="text-xs text-gray-500 mt-2">
          Due: {new Date(issue.dueDate).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}

export default IssueCard;


