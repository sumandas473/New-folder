import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiMessageCircle, FiFileText, FiUser } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import config from '../config';

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
`;

const ChatHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  font-size: 1.1rem;
`;

const ChatMessages = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MessageContainer = styled(motion.div)`
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
`;

const MessageAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  color: white;
  flex-shrink: 0;
  background: ${props => props.isUser ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#28a745'};
`;

const MessageContent = styled.div`
  flex: 1;
  max-width: calc(100% - 40px);
`;

const MessageBubble = styled.div`
  background: ${props => props.isUser ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f8f9fa'};
  color: ${props => props.isUser ? 'white' : '#333'};
  padding: 1rem;
  border-radius: 12px;
  border: ${props => props.isUser ? 'none' : '1px solid #e9ecef'};
  line-height: 1.5;
  word-wrap: break-word;
`;

const MessageText = styled.div`
  font-size: 0.9rem;
  margin-bottom: ${props => props.hasCitations ? '0.75rem' : '0'};
`;

const CitationsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
`;

const CitationButton = styled(motion.button)`
  background: #007bff;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    background: #0056b3;
    transform: translateY(-1px);
  }
`;

const CitationTooltip = styled.div`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: #333;
  color: white;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
  z-index: 10;

  ${CitationButton}:hover & {
    opacity: 1;
  }
`;

const ChatInput = styled.div`
  border-top: 1px solid #e9ecef;
  padding: 1rem;
  background: white;
`;

const InputContainer = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
`;

const MessageInput = styled.textarea`
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 0.75rem;
  font-size: 0.9rem;
  resize: none;
  min-height: 40px;
  max-height: 120px;
  font-family: inherit;
  line-height: 1.4;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &::placeholder {
    color: #999;
  }
`;

const SendButton = styled(motion.button)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const EmptyState = styled(motion.div)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  text-align: center;
  padding: 2rem;
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  color: #ddd;
  margin-bottom: 1rem;
`;

const EmptyText = styled.div`
  font-size: 1rem;
  margin-bottom: 0.5rem;
  font-weight: 500;
`;

const EmptySubtext = styled.div`
  font-size: 0.875rem;
  color: #999;
`;

const LoadingMessage = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-style: italic;
`;

const LoadingDots = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const Dot = styled(motion.div)`
  width: 6px;
  height: 6px;
  background: #667eea;
  border-radius: 50%;
`;

const ChatInterface = ({ documentId, onCitationClick }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (documentId) {
      // Add welcome message when document is selected
      setMessages([{
        id: 'welcome',
        type: 'assistant',
        text: `Hello! I'm ready to help you explore this document. Ask me anything about its content, and I'll provide answers with relevant citations.`,
        citations: [],
        timestamp: new Date()
      }]);
    } else {
      setMessages([]);
    }
  }, [documentId]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !documentId || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      text: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`${config.API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.text,
          documentId: documentId
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const assistantMessage = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          text: data.response,
          citations: data.citations || [],
          timestamp: new Date()
        };

        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        text: 'Sorry, I encountered an error while processing your request. Please try again.',
        citations: [],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCitationClick = (pageNumber) => {
    onCitationClick(pageNumber);
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!documentId) {
    return (
      <ChatContainer>
        <ChatHeader>
          <FiMessageCircle />
          Chat Interface
        </ChatHeader>
        <EmptyState
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <EmptyIcon>
            <FiMessageCircle />
          </EmptyIcon>
          <EmptyText>Select a document to start chatting</EmptyText>
          <EmptySubtext>
            Upload a PDF and ask questions about its content
          </EmptySubtext>
        </EmptyState>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <FiMessageCircle />
        Chat Interface
      </ChatHeader>

      <ChatMessages>
        <AnimatePresence>
          {messages.map((message) => (
            <MessageContainer
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <MessageAvatar isUser={message.type === 'user'}>
                {message.type === 'user' ? <FiUser /> : <FiFileText />}
              </MessageAvatar>
              
              <MessageContent>
                <MessageBubble isUser={message.type === 'user'}>
                  <MessageText hasCitations={message.citations?.length > 0}>
                    <ReactMarkdown>
                      {message.text}
                    </ReactMarkdown>
                  </MessageText>
                  
                  {message.citations && message.citations.length > 0 && (
                    <CitationsContainer>
                      {message.citations.map((citation, index) => (
                        <CitationButton
                          key={index}
                          onClick={() => handleCitationClick(citation.pageNumber)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Page {citation.pageNumber}
                          <CitationTooltip>
                            {citation.text}
                          </CitationTooltip>
                        </CitationButton>
                      ))}
                    </CitationsContainer>
                  )}
                </MessageBubble>
              </MessageContent>
            </MessageContainer>
          ))}
        </AnimatePresence>

        {isLoading && (
          <MessageContainer
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <MessageAvatar>
              <FiFileText />
            </MessageAvatar>
            <MessageContent>
              <MessageBubble>
                <LoadingMessage>
                  Thinking
                  <LoadingDots>
                    <Dot animate={{ y: [0, -10, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                    <Dot animate={{ y: [0, -10, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                    <Dot animate={{ y: [0, -10, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
                  </LoadingDots>
                </LoadingMessage>
              </MessageBubble>
            </MessageContent>
          </MessageContainer>
        )}

        <div ref={messagesEndRef} />
      </ChatMessages>

      <ChatInput>
        <InputContainer>
          <MessageInput
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question about the document..."
            disabled={isLoading}
          />
          <SendButton
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiSend />
          </SendButton>
        </InputContainer>
      </ChatInput>
    </ChatContainer>
  );
};

export default ChatInterface;
