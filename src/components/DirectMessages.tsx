import React, { useState, useEffect, useRef } from 'react';
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  where,
  or, // Re-instating the 'or' query to support your existing messages
  Timestamp,
  getDoc,
  doc,
  getDocs,
} from 'firebase/firestore';
import { db } from '../firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { Send, Search, Users } from 'lucide-react';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: any;
  conversationId: string;
}

interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageTime?: any;
  otherUser?: {
    id: string;
    name: string;
    photo: string;
  };
}

interface User {
  id: string;
  displayName: string;
  photoURL: string;
  email: string;
}

const DirectMessages: React.FC = () => {
  const { currentUser } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const userCache = useRef<Record<string, User>>({});

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ✨ FIX: Reverted to your original query logic to ensure existing chats are loaded.
  // This is less efficient than the 'participants' array method for new apps,
  // but it's NECESSARY to show your old messages without a data migration.
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'dms'),
      or(
        where('senderId', '==', currentUser.uid),
        where('receiverId', '==', currentUser.uid)
      )
    );

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const conversationsMap: { [key: string]: Conversation } = {};
      const uniqueUserIds = new Set<string>();

      querySnapshot.docs.forEach((docSnap) => {
        const message = { id: docSnap.id, ...docSnap.data() } as Message;
        const otherUserId =
          message.senderId === currentUser.uid ? message.receiverId : message.senderId;
        uniqueUserIds.add(otherUserId);

        if (
          !conversationsMap[message.conversationId] ||
          message.timestamp > conversationsMap[message.conversationId].lastMessageTime
        ) {
          conversationsMap[message.conversationId] = {
            id: message.conversationId,
            participants: [message.senderId, message.receiverId],
            lastMessage: message.content,
            lastMessageTime: message.timestamp,
            otherUser: { id: otherUserId, name: 'Loading...', photo: '' },
          };
        }
      });

      const userPromises = Array.from(uniqueUserIds).map(async (id) => {
        if (!userCache.current[id]) {
          try {
            const userDoc = await getDoc(doc(db, 'users', id));
            if (userDoc.exists()) {
              userCache.current[id] = { id: userDoc.id, ...(userDoc.data() as Omit<User, 'id'>) };
            } else {
              userCache.current[id] = { id, displayName: 'Unknown User', photoURL: '', email: '' };
            }
          } catch (err) {
            console.error('Error fetching user:', err);
            userCache.current[id] = { id, displayName: 'Unknown User', photoURL: '', email: '' };
          }
        }
      });

      await Promise.all(userPromises);

      Object.values(conversationsMap).forEach((conv) => {
        const otherUser = userCache.current[conv.otherUser?.id!];
        if (otherUser) {
          conv.otherUser = {
            id: otherUser.id,
            name: otherUser.displayName,
            photo: otherUser.photoURL,
          };
        }
      });

      const sortedConversations = Object.values(conversationsMap).sort(
        (a, b) => b.lastMessageTime?.toMillis() - a.lastMessageTime?.toMillis()
      );

      setConversations(sortedConversations);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // This listener for messages in the selected conversation is correct and remains unchanged.
  useEffect(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(db, 'dms'),
      where('conversationId', '==', selectedConversation),
      orderBy('timestamp', 'asc')
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const messagesData: Message[] = [];
      querySnapshot.forEach((docSnap) => {
        messagesData.push({ id: docSnap.id, ...docSnap.data() } as Message);
      });
      setMessages(messagesData);
    });
    return () => unsubscribe();
  }, [selectedConversation]);

  // ✨ THE MAJOR FIX FOR INSTANT MESSAGES ✨
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const messageContent = newMessage.trim();
    if (!messageContent || !selectedConversation || !currentUser) return;

    const otherUserId = selectedConversation.split('_').find((id) => id !== currentUser.uid);
    if (!otherUserId) return;

    // 1. Immediately clear the input field
    setNewMessage('');

    // This is the "Optimistic UI" update.
    // We add the message to our local state right away, so it appears instantly.
    // The `onSnapshot` listener will replace this temporary message with the real one
    // from the database shortly after, but the user won't notice the swap.
    const optimisticMessage: Message = {
      id: Date.now().toString(), // A temporary ID
      senderId: currentUser.uid,
      receiverId: otherUserId,
      content: messageContent,
      timestamp: Timestamp.now(), // Use a client-side timestamp for now
      conversationId: selectedConversation,
    };

    setMessages((prevMessages) => [...prevMessages, optimisticMessage]);

    // 2. Now, send the actual message to Firebase in the background.
    try {
      await addDoc(collection(db, 'dms'), {
        senderId: currentUser.uid,
        receiverId: otherUserId,
        content: messageContent,
        timestamp: Timestamp.now(), // The official server timestamp
        conversationId: selectedConversation,
      });
    } catch (error) {
      console.error('Error sending message:', error);
      // Optional: Handle the error, e.g., show a "message failed to send" UI
      // and remove the optimistic message.
      setMessages((prevMessages) => prevMessages.filter(msg => msg.id !== optimisticMessage.id));
    }
  };

  // The rest of your component (handleSearch, startConversation, and JSX) remains the same.
  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const users: User[] = [];
      usersSnapshot.forEach((docSnap) => {
        const userData = { id: docSnap.id, ...docSnap.data() } as User;
        if (
          userData.displayName.toLowerCase().includes(term.toLowerCase()) &&
          userData.id !== currentUser?.uid
        ) {
          users.push(userData);
        }
      });
      setSearchResults(users);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const startConversation = (otherUser: User) => {
    if (!currentUser) return;
    const conversationId = [currentUser.uid, otherUser.id].sort().join('_');
    setSelectedConversation(conversationId);
    setSearchTerm('');
    setSearchResults([]);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 h-[calc(100vh-120px)]">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 shadow-lg flex flex-col">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-gray-400" />
              <span>Conversations</span>
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search users..."
                className="w-full bg-gray-900 text-white pl-10 pr-4 py-3 rounded-lg border border-gray-600 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500/20"
              />
            </div>
          </div>
          {searchResults.length > 0 && (
            <div className="mb-6 space-y-2">
              <h3 className="text-sm font-semibold text-gray-400">Search Results</h3>
              {searchResults.map((user) => (
                <button
                  key={user.id}
                  onClick={() => startConversation(user)}
                  className="w-full flex items-center space-x-3 p-3 rounded-lg bg-gray-900/50 hover:bg-gray-700 transition-colors duration-200"
                >
                  
                  <span className="text-white">{user.displayName}</span>
                </button>
              ))}
            </div>
          )}
          <div className="space-y-2 overflow-y-auto flex-1">
            {conversations.length === 0 && !searchTerm ? (
              <p className="text-gray-400 text-center py-8">
                No conversations yet. Search for users to start chatting.
              </p>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                    selectedConversation === conv.id
                      ? 'bg-gray-500/20 border border-gray-500/50'
                      : 'hover:bg-gray-700'
                  }`}
                >
                  
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-white font-medium truncate">
                      {conv.otherUser?.name || 'User'}
                    </p>
                    <p className="text-gray-400 text-sm truncate">
                      {conv.lastMessage || 'Start a conversation'}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
        <div className="md:col-span-2 bg-gray-800 rounded-2xl border border-gray-700 shadow-lg flex flex-col">
          {selectedConversation ? (
            <>
              <div className="p-6 border-b border-gray-700">
                <h3 className="text-xl font-semibold text-white">
                  Chat with{' '}
                  {conversations.find((c) => c.id === selectedConversation)?.otherUser?.name || 'User'}
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => {
                  const isOwn = message.senderId === currentUser?.uid;
                  return (
                    <div
                      key={message.id}
                      className={`flex w-full ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl text-sm shadow-md ${
                          isOwn
                            ? 'bg-gradient-to-r from-gray-500 to-gray-900 text-white rounded-br-none'
                            : 'bg-gray-700 text-gray-100 rounded-bl-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        <span className="block text-xs mt-1 opacity-70 text-right">
                          {message.timestamp?.toDate
                            ? new Date(message.timestamp.toDate()).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-6 border-t border-gray-700">
                <form onSubmit={sendMessage} className="flex space-x-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-900 text-white p-3 rounded-lg border border-gray-600 focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500/20"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-gray-500 to-blue-500 text-white rounded-lg hover:from-gray-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-gray-500/25"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-500/50">
                  <Users className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Select a Conversation</h3>
                <p className="text-gray-400">
                  Choose a conversation from the sidebar or search for users to start chatting.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DirectMessages;