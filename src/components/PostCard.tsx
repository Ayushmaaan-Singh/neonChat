import React, { useState } from 'react';
import { Heart, MessageCircle, HelpCircle, MessageSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import CommentCard from './CommentCard';

interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  timestamp: any;
  likes: string[];
  type: 'post' | 'question';
}

interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  timestamp: any;
}

interface PostCardProps {
  post: Post;
  comments: Comment[];
  onLike: (postId: string, isLiked: boolean) => void;
  onAddComment: (postId: string, content: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, comments, onLike, onAddComment }) => {
  const { currentUser } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLiked = post.likes.includes(currentUser?.uid || '');
  const timeAgo = post.timestamp?.toDate ? new Date(post.timestamp.toDate()).toLocaleString() : '';

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddComment(post.id, newComment.trim());
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg hover:border-gray-600 transition-all duration-200">
      <div className="flex items-start space-x-4">
       
        
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="font-semibold text-white">{post.authorName}</h3>
            <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs ${
              post.type === 'question' 
                ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                : 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
            }`}>
              {post.type === 'question' ? <HelpCircle className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
              <span>{post.type === 'question' ? 'Question' : 'Post'}</span>
            </div>
            <span className="text-gray-500 text-sm">{timeAgo}</span>
          </div>
          
          <p className="text-gray-300 mb-4 leading-relaxed">{post.content}</p>
          
          <div className="flex items-center space-x-6">
            <button
              onClick={() => onLike(post.id, isLiked)}
              className={`flex items-center space-x-2 transition-all duration-200 ${
                isLiked 
                  ? 'text-red-400 hover:text-red-300' 
                  : 'text-gray-400 hover:text-red-400'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{post.likes.length}</span>
            </button>
            
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-2 text-gray-400 hover:text-gray-400 transition-colors duration-200"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{comments.length}</span>
            </button>
          </div>
        </div>
      </div>

      {showComments && (
        <div className="mt-6 border-t border-gray-700 pt-4">
          <form onSubmit={handleSubmitComment} className="mb-4">
            <div className="flex space-x-3">
              
              <div className="flex-1 flex space-x-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 bg-gray-900 text-white p-3 rounded-lg border border-gray-600 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || isSubmitting}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-gray-500"
                >
                  {isSubmitting ? '...' : 'Reply'}
                </button>
              </div>
            </div>
          </form>

          <div className="space-y-3">
            {comments.map((comment) => (
              <CommentCard key={comment.id} comment={comment} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;