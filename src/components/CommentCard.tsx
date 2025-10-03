import React from 'react';

interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  timestamp: any;
}

interface CommentCardProps {
  comment: Comment;
}

const CommentCard: React.FC<CommentCardProps> = ({ comment }) => {
  const timeAgo = comment.timestamp?.toDate ? new Date(comment.timestamp.toDate()).toLocaleString() : '';

  return (
    <div className="flex items-start space-x-3 p-3 bg-gray-900/50 rounded-lg border border-gray-700/50">

      
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-1">
          <span className="font-medium text-white text-sm">{comment.authorName}</span>
          <span className="text-gray-500 text-xs">{timeAgo}</span>
        </div>
        <p className="text-gray-300 text-sm leading-relaxed">{comment.content}</p>
      </div>
    </div>
  );
};

export default CommentCard;