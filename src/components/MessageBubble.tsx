import React from 'react';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: any;
  conversationId: string;
}

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn }) => {
  const timeString = message.timestamp?.toDate 
    ? new Date(message.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-lg ${
          isOwn
            ? 'bg-gradient-to-r from-gray-500 to-gray-800 text-white shadow-gray-500'
            : 'bg-gray-700 text-white border border-gray-600'
        }`}
      >
        <p className="text-sm leading-relaxed">{message.content}</p>
        <p className={`text-xs mt-1 ${
          isOwn ? 'text-gray-100' : 'text-gray-400'
        }`}>
          {timeString}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;