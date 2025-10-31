function Comments({ comments }) {
  if (!comments || comments.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Comments</h3>
        <p className="text-gray-500 text-center py-4">No comments yet. Be the first to comment!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Comments ({comments.length})</h3>
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment._id} className="border-l-4 border-indigo-200 pl-4 py-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-semibold text-gray-800">{comment.authorId?.name}</span>
              <span className="text-sm text-gray-500">
                {new Date(comment.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Comments;


