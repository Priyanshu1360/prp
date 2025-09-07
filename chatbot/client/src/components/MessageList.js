import React from 'react';
import styled from 'styled-components';
import { Message, User, Bot, Clock } from 'lucide-react';

const MessagesContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const MessageWrapper = styled.div`
  display: flex;
  justify-content: ${props => props.isUser ? 'flex-end' : 'flex-start'};
  align-items: flex-start;
  gap: 10px;
`;

const MessageBubble = styled.div`
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  background: ${props => props.isUser ? '#007bff' : '#f1f3f4'};
  color: ${props => props.isUser ? 'white' : '#333'};
  position: relative;
  word-wrap: break-word;
  line-height: 1.4;
`;

const MessageIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.isUser ? '#007bff' : '#e9ecef'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: ${props => props.isUser ? 'white' : '#6c757d'};
`;

const MessageTime = styled.div`
  font-size: 0.75rem;
  color: #6c757d;
  margin-top: 4px;
  text-align: ${props => props.isUser ? 'right' : 'left'};
`;

const MessageContent = styled.div`
  white-space: pre-wrap;
`;

const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #f1f3f4;
  border-radius: 18px;
  max-width: 70%;
`;

const TypingDots = styled.div`
  display: flex;
  gap: 4px;
  
  span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #6c757d;
    animation: typing 1.4s infinite ease-in-out;
    
    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
    &:nth-child(3) { animation-delay: 0s; }
  }
  
  @keyframes typing {
    0%, 80%, 100% {
      transform: scale(0.8);
      opacity: 0.5;
    }
    40% {
      transform: scale(1);
      opacity: 1;
    }
  }
`;

function MessageList({ messages }) {
    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <MessagesContainer>
            {messages.map((message) => (
                <MessageWrapper key={message.id} isUser={message.type === 'user'}>
                    {message.type === 'bot' && (
                        <MessageIcon isUser={false}>
                            <Bot size={16} />
                        </MessageIcon>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '70%' }}>
                        <MessageBubble isUser={message.type === 'user'}>
                            <MessageContent>{message.content}</MessageContent>
                        </MessageBubble>
                        <MessageTime isUser={message.type === 'user'}>
                            {formatTime(message.timestamp)}
                        </MessageTime>
                    </div>

                    {message.type === 'user' && (
                        <MessageIcon isUser={true}>
                            <User size={16} />
                        </MessageIcon>
                    )}
                </MessageWrapper>
            ))}
        </MessagesContainer>
    );
}

export default MessageList;
