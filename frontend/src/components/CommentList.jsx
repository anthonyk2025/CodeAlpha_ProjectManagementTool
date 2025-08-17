import React, { useState, useEffect } from 'react';
import { api } from '../api.js';

export default function CommentList({ taskId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!taskId) return;
    setIsLoading(true);
    api(`/comments/task/${taskId}`)
      .then(data => setComments(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))) // Sort newest first
      .catch(err => console.error("Failed to load comments:", err))
      .finally(() => setIsLoading(false));
  }, [taskId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const createdComment = await api('/comments', {
        method: 'POST',
        body: JSON.stringify({ text: newComment, task: taskId }),
      });
      // Add the new comment to the top of the list instantly
      setComments([createdComment, ...comments]);
      setNewComment(''); // Clear the input field
    } catch (err) {
      console.error("Failed to post comment:", err);
      // Optionally, show an error to the user
    }
  };

  return (
    <div>
      {/* The form for adding a new comment */}
      <form onSubmit={handleAddComment} className="add-comment-form">
        <textarea
          className="form-input"
          rows="1" // Starts small and can grow if you add more CSS
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          required
        />
        <button type="submit" className="btn primary">Send</button>
      </form>

      {/* The list of existing comments */}
      <div className="comment-list">
        {isLoading ? (
          <p style={{ color: 'var(--muted)' }}>Loading comments...</p>
        ) : (
          <>
            {comments.length > 0 ? (
              comments.map(comment => (
                <div key={comment._id} className="comment-item">
                  {/* You can add an avatar here in the future */}
                  <div>
                    <p className="comment-author">
                      {comment.author?.name || 'Unknown User'}
                    </p>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '1rem' }}>
                No comments yet. Be the first to say something!
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}