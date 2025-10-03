import React, { useState } from 'react';
import { Send, HelpCircle, MessageSquare } from 'lucide-react';

interface PostFormProps {
  onCreatePost: (content: string, type: 'post' | 'question') => void;
}

const PostForm: React.FC<PostFormProps> = ({ onCreatePost }) => {
  const [content, setContent] = useState('');
  const [type, setType] = useState<'post' | 'question'>('post');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await onCreatePost(content.trim(), type);
      setContent('');
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex space-x-2 mb-4">
          <button
            type="button"
            onClick={() => setType('post')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
              type === 'post'
                ? 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
                : 'text-gray-400 hover:text-white border border-gray-600'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Post</span>
          </button>
          <button
            type="button"
            onClick={() => setType('question')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
              type === 'question'
                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                : 'text-gray-400 hover:text-white border border-gray-600'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Question</span>
          </button>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={type === 'post' ? "What's on your mind?" : "Ask the community..."}
          className="w-full bg-gray-900 text-white p-4 rounded-lg border border-gray-600 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500/20 resize-none"
          rows={3}
          maxLength={500}
        />

        <div className="flex items-center justify-between">
          <span className="text-gray-500 text-sm">
            {content.length}/500
          </span>
          
          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="flex items-center space-x-2 bg-gradient-to-r from-gray-500 to-gray-800 text-white px-6 py-2 rounded-lg font-semibold hover:from-gray-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-gray-500/25"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Posting...' : 'Share'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;