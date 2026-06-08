import React, { useState, useEffect, useRef } from 'react';
import { Bot, Paperclip, Send } from 'lucide-react';
import '../../styles/shared/Chatbot.css';
import chatbotIconImg from '../../assets/images/chatbot icon.png';

const ROLE_SUGGESTIONS = {
  Manager: [
    "Show today's sales",
    "Give me a daily summary",
    "Predict tomorrow's sales",
    "Top-selling products today",
    "Daily report",
    "Inventory analytics",
  ],

  HR: [
    "Show today's attendance",
    "How many employees are on leave?",
    "List pending leave requests",
    "Department attendance summary",
    "Recent hires this month",
    "Generate HR report",
  ],

  Admin: [
    "System health status",
    "Active user sessions",
    "Recent login activity",
    "Pending approvals",
    "User management summary",
    "Generate audit report",
  ],

  default: [
    "Give me a summary",
    "What can you help me with?",
    "Show recent activity",
    "Generate a report",
  ],
};

const ROLE_RESPONSES = {
  Manager: [
    "Today's sales reached $32,800 across 89 orders.",
    "Daily summary generated successfully.",
    "Tomorrow's sales expected at $35,200.",
  ],

  HR: [
    "Today's attendance rate is 95.1%.",
    "3 employees are currently on leave.",
    "HR report generated successfully.",
  ],

  default: [
    "I'm here to help!",
    "Report generated successfully.",
    "Here's your requested summary.",
  ],
};

export default function Chatbot({
  role = 'default',
  userName = 'User',
}) {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationActive, setConversationActive] =
    useState(false);

  const messagesEndRef = useRef(null);

  const suggestions =
    ROLE_SUGGESTIONS[role] ||
    ROLE_SUGGESTIONS.default;

  const responses =
    ROLE_RESPONSES[role] ||
    ROLE_RESPONSES.default;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, isTyping]);

  const sendMessage = (text) => {
    if (!text.trim() || isTyping) return;

    const userMessage = {
      role: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);

    setConversationActive(true);
    setIsTyping(true);
    setInputValue('');

    const delay = Math.random() * 1500 + 1200;

    setTimeout(() => {
      const idx = Math.floor(
        Math.random() * responses.length
      );

      setIsTyping(false);

      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: 'ai',
            content: responses[idx],
          },
        ]);
      }, 100);
    }, delay);
  };

  const handleSend = () => {
    sendMessage(inputValue);
  };

  const handleSuggestionClick = (suggestion) => {
    sendMessage(suggestion);
  };

  return (
    <div className="chatbot-container">

      <div className="chatbot-hero">

        <div className="hero-image-wrapper">
          <img
            src={chatbotIconImg}
            alt="AI Assistant"
            className="hero-image"
          />
        </div>

        <h1 className="hero-title">
          Ask our AI anything
        </h1>
      </div>

      {/* Content */}

      <div className="chatbot-content-area">

        {!conversationActive ? (

          <div className="suggestions-section">

            <h6 className="suggestions-subtitle">
              Suggestions on what to ask our AI
            </h6>

            <div className="suggestions-grid">

              {suggestions.map((s, i) => (
                <button
                  key={i}
                  className="suggestion-btn"
                  onClick={() =>
                    handleSuggestionClick(s)
                  }
                >
                  {s}
                </button>
              ))}

            </div>

          </div>

        ) : (

          <div className="messages-section">

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`message-bubble ${msg.role}-message`}
              >

                {msg.role === 'ai' && (
                  <div className="ai-icon">
                    <img
                      src={chatbotIconImg}
                      alt="AI Assistant"
                      className="hero-image"
                    />
                  </div>
                )}

                <div className="message-content-wrapper">

                  <div className="message-content">
                    {msg.content}
                  </div>

                  {msg.role === 'user' && (
                    <div className="user-accent-line" />
                  )}

                  {msg.role === 'ai' && (
                    <div className="ai-accent-line" />
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="user-avatar">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                )}

              </div>
            ))}

            {isTyping && (
              <div className="message-bubble ai-message">

                <div className="ai-icon">
                  <img
                    src={chatbotIconImg}
                    alt="AI Assistant"
                    className="hero-image"
                  />
                </div>


                <div className="message-content-wrapper">

                  <div className="message-content thinking-content">

                    <div className="thinking-dots">
                      <span className="dot"></span>
                      <span className="dot"></span>
                      <span className="dot"></span>
                    </div>


                    <span className="thinking-text">
                      Thinking
                    </span>

                  </div>

                </div>

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>
        )}

      </div>

      {/* Input */}

      <div className="input-bar">

        <div className="input-wrapper">

          <input
            type="text"
            value={inputValue}
            className="chat-input"
            placeholder={
              isTyping
                ? 'AI is typing...'
                : 'Ask here about anything'
            }
            onChange={(e) =>
              setInputValue(e.target.value)
            }
            onKeyDown={(e) =>
              e.key === 'Enter' && handleSend()
            }
            disabled={isTyping}
          />

          <div className="input-icons">

            <Paperclip
              size={20}
              className="input-icon"
            />

            <Send
              size={20}
              className={`send-icon ${!inputValue.trim() || isTyping
                ? 'send-icon--disabled'
                : ''
                }`}
              onClick={handleSend}
            />

          </div>

        </div>

      </div>

    </div>
  );
}