import IssueCard from './IssueCard';

const columns = [
  { id: 'Open', title: 'Open', color: 'bg-gray-100' },
  { id: 'In-Progress', title: 'In Progress', color: 'bg-blue-100' },
  { id: 'Resolved', title: 'Resolved', color: 'bg-green-100' },
  { id: 'Closed', title: 'Closed', color: 'bg-purple-100' }
];

function KanbanBoard({ issues }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {columns.map(column => {
        const columnIssues = issues.filter(issue => issue.status === column.id);
        return (
          <div key={column.id} className="bg-gray-50 rounded-lg p-4">
            <div className={`${column.color} rounded-lg p-3 mb-4`}>
              <h3 className="font-semibold text-gray-800">{column.title}</h3>
              <span className="text-sm text-gray-600">{columnIssues.length} issues</span>
            </div>
            <div className="space-y-3">
              {columnIssues.map(issue => (
                <IssueCard key={issue._id} issue={issue} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default KanbanBoard;


