import React, { useState, useEffect } from 'react';
import { doc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { Edit3, Save, X } from 'lucide-react';
import PostCard from './PostCard';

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

const Profile: React.FC = () => {
  const { currentUser } = useAuth();
  const [bio, setBio] = useState('');
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'posts'), 
      where('authorId', '==', currentUser.uid)
    );
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData: Post[] = [];
      querySnapshot.forEach((doc) => {
        postsData.push({ id: doc.id, ...doc.data() } as Post);
      });
      setUserPosts(postsData.sort((a, b) => b.timestamp - a.timestamp));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleSaveBio = async () => {
    if (!currentUser) return;

    try {
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, { bio });
      setIsEditingBio(false);
    } catch (error) {
      console.error('Error updating bio:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-white-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8">
      {/* Profile Header */}
      <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-lg">
        <div className="flex items-start space-x-6">
         {currentUser?.photoURL ? (
  // If photoURL exists, render the image
<img
    src={currentUser.photoURL}
    alt={currentUser.displayName || 'User Profile'}
    className="w-24 h-24 rounded-full border-4 border-gray-400 object-cover shadow-lg shadow-gray-500/50"
          referrerPolicy='no-referrer'
  />
) : (
  // If photoURL is missing, render this fallback div
  <div className="w-24 h-24 rounded-full border-4 border-gray-400 bg-gray-700 flex items-center justify-center shadow-lg shadow-gray-500/50">
    <span className="text-4xl font-bold text-gray-300">
      {currentUser?.displayName ? currentUser.displayName.charAt(0).toUpperCase() : '?'}
    </span>
  </div>
)}
          
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white mb-2">
              {currentUser?.displayName}
            </h1>
            <p className="text-gray-400 mb-4">{currentUser?.email}</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Bio</h3>
                {!isEditingBio && (
                  <button
                    onClick={() => setIsEditingBio(true)}
                    className="text-gray-400 hover:text-gray-300 transition-colors duration-200"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {isEditingBio ? (
                <div className="space-y-3">
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    className="w-full bg-gray-900 text-white p-3 rounded-lg border border-gray-600 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500/20 resize-none"
                    rows={3}
                    maxLength={200}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 text-sm">{bio.length}/200</span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setIsEditingBio(false)}
                        className="flex items-center space-x-1 px-3 py-1 text-gray-400 hover:text-white transition-colors duration-200"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                      <button
                        onClick={handleSaveBio}
                        className="flex items-center space-x-1 px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors duration-200"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-300">
                  {bio || 'No bio yet. Click the edit button to add one.'}
                </p>
              )}
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-700">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-400">{userPosts.length}</p>
              <p className="text-gray-400">Posts</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-400">
                {userPosts.filter(post => post.type === 'question').length}
              </p>
              <p className="text-gray-400">Questions</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-400">
                {userPosts.reduce((total, post) => total + post.likes.length, 0)}
              </p>
              <p className="text-gray-400">Likes Received</p>
            </div>
          </div>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white">Your Posts</h2>
        {userPosts.length === 0 ? (
          <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 text-center">
            <p className="text-gray-400">You haven't posted anything yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {userPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                comments={[]} // Not showing comments in profile view
                onLike={() => {}} // Disabled in profile view
                onAddComment={() => {}} // Disabled in profile view
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;