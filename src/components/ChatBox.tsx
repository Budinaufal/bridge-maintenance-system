import React, { useState, useRef, useEffect } from 'react';
import './ChatBox.css';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatBoxProps {
  selectedTaskId?: string;
}

// Bridge maintenance knowledge base
const BRIDGE_KNOWLEDGE: Record<string, string> = {
  'inspection': 'Bridge inspection involves a thorough visual examination of all structural components including the deck, piers, cables, bearings, and expansion joints. Visual checks should be conducted from multiple angles, and detailed documentation should be maintained.',
  'structural inspection': 'Structural inspection includes checking for cracks, corrosion, spalling, deflection, and alignment issues. Non-destructive testing methods like ultrasonic testing, ground-penetrating radar, and thermography can be used for deeper analysis.',
  'corrosion': 'Corrosion is the deterioration of bridge materials, mainly steel reinforcement and concrete. Early signs include rust staining, white deposits (efflorescence), and loss of material. Prevention includes proper drainage, protective coatings, and regular maintenance.',
  'crack detection': 'Cracks indicate structural stress or deterioration. Hairline cracks are minor but should be monitored. Wider cracks (>0.3mm) may require immediate attention. Mapping and measuring cracks helps track progression over time.',
  'maintenance': 'Bridge maintenance includes cleaning, painting, repair of damaged sections, and replacement of worn components. Regular maintenance extends bridge life and prevents costly repairs.',
  'surface cleaning': 'Surface cleaning removes dirt, algae, and corrosion products. High-pressure water cleaning is common, but should be done carefully to avoid damaging protective coatings or pushing water into sealed joints.',
  'structural repair': 'Structural repairs address significant damage like concrete spalling, steel corrosion, or cracked members. This may involve epoxy injection, reinforcement addition, or component replacement.',
  'protective coating': 'Protective coatings prevent corrosion and extend material life. Types include paint, epoxy, polyurethane, and zinc-rich coatings. Proper surface preparation is critical for coating adhesion.',
  'load testing': 'Load testing verifies that the bridge can safely carry design loads. Static load tests apply known loads and measure deflection. Dynamic tests check response to moving loads and vibrations.',
  'safety verification': 'Safety verification ensures the bridge meets current safety standards and regulations. This includes checking capacity, stability, and functionality of safety features.',
  'bearing': 'Bridge bearings transfer loads from the superstructure to substructure. They allow for vertical, horizontal, and rotational movement. Worn bearings require replacement.',
  'expansion joint': 'Expansion joints accommodate thermal expansion and contraction. Proper maintenance prevents water infiltration and pavement damage at these critical points.',
  'deck': 'The bridge deck carries traffic and distributes loads. Regular inspection of the deck surface for potholes, cracking, and delamination is essential.',
  'piers': 'Piers support the bridge superstructure. They must be checked for settlement, scour (in water), cracks, and spalling. Underwater inspection may be needed for bridge piers in water.',
  'cables': 'For cable-stayed or suspension bridges, cable inspection is critical. Check for corrosion, broken wires, and proper tension. Cable replacement is expensive but necessary when deterioration is evident.',
  'default': 'I can help you with bridge maintenance and inspection questions. Ask about inspection procedures, corrosion, maintenance work, load testing, or any specific bridge components. What would you like to know?'
};

const getBridgeResponse = (userMessage: string): string => {
  const lowerMessage = userMessage.toLowerCase();
  
  // Check for keywords in the message
  for (const [keyword, response] of Object.entries(BRIDGE_KNOWLEDGE)) {
    if (lowerMessage.includes(keyword)) {
      return response;
    }
  }
  
  // Default response if no keywords match
  return BRIDGE_KNOWLEDGE.default;
};

export const ChatBox: React.FC<ChatBoxProps> = ({ selectedTaskId }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      type: 'assistant',
      content: 'Hello! I\'m your Bridge Maintenance Assistant. I can help you with questions about bridge inspection, maintenance, corrosion, load testing, and safety verification. What would you like to know?',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // If a task is selected, show context
  useEffect(() => {
    if (selectedTaskId) {
      setInputValue(`Tell me about ${selectedTaskId.replace('-', ' ')}`);
    }
  }, [selectedTaskId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate API delay
    setTimeout(() => {
      const assistantResponse = getBridgeResponse(inputValue);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: assistantResponse,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
      inputRef.current?.focus();
    }, 300);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: '0',
        type: 'assistant',
        content: 'Chat cleared. How can I help you with bridge maintenance?',
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="chatbox-container">
      <div className="chatbox-header">
        <h3>🔧 Bridge Maintenance Assistant</h3>
        <button onClick={handleClearChat} className="clear-btn" title="Clear chat">
          ✕
        </button>
      </div>

      <div className="messages-container">
        {messages.map((message) => (
          <div key={message.id} className={`message message-${message.type}`}>
            <div className="message-avatar">
              {message.type === 'user' ? '👤' : '🤖'}
            </div>
            <div className="message-content">
              <p>{message.content}</p>
              <span className="message-time">
                {message.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message message-assistant">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="chatbox-input-form">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask about inspection, maintenance, corrosion..."
          disabled={isLoading}
          className="chatbox-input"
        />
        <button type="submit" disabled={isLoading || !inputValue.trim()} className="send-btn">
          {isLoading ? '...' : '→'}
        </button>
      </form>

      <div className="chatbox-footer">
        <small>💡 Tip: Ask about inspection, corrosion, maintenance, or structural components</small>
      </div>
    </div>
  );
};
