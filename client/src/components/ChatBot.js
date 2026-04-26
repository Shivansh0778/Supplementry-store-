import React, { useState, useRef, useEffect } from 'react';
import styles from './ChatBot.module.css';

const TITAN_KNOWLEDGE = {
  supplements: [
    { keywords: ['creatine', 'safe', 'usage'], answer: "Creatine is one of the most researched supplements. Safe usage typically involves a 5g daily dose. No loading phase is required, but consistency is key for muscle saturation." },
    { keywords: ['protein', 'whey', 'how much'], answer: "For muscle building, aim for 1.6g to 2.2g of protein per kg of body weight. Whey protein is ideal post-workout due to fast absorption." },
    { keywords: ['pre-workout', 'caffeine', 'side effects'], answer: "Pre-workouts boost focus and energy. Start with a half dose to assess tolerance. Avoid taking within 6 hours of sleep to prevent insomnia." },
    { keywords: ['bcaa', 'recovery'], answer: "BCAAs help prevent muscle breakdown during long fasted workouts. However, if your protein intake is high, they are often secondary to EAA (Essential Amino Acids)." }
  ],
  training: [
    { keywords: ['muscle', 'build', 'fast'], answer: "Focus on Progressive Overload—gradually increasing weight, reps, or sets over time. Combined with a caloric surplus and 7-9 hours of sleep." },
    { keywords: ['strength', 'low reps'], answer: "For pure strength, focus on compound lifts (Squat, Deadlift, Bench) in the 1-5 rep range with long rest periods (3-5 mins)." },
    { keywords: ['split', 'routine', 'beginner'], answer: "Beginners often see best results with a 3-day Full Body split or a 4-day Upper/Lower split to maximize frequency per muscle group." }
  ],
  defaults: [
    "I'm Titan AI. I can help with supplement safety, dosage, and training advice. What's on your mind?",
    "Interesting question! For that, I recommend focusing on foundational compound movements and hitting your daily protein targets.",
    "Safety first: Always consult a professional before starting new high-stimulant supplements. How else can I help?"
  ]
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hey! I'm Titan AI. Ask me anything about supplements, safety, or training!", isBot: true }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const findResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    
    // Check supplements
    for (const item of TITAN_KNOWLEDGE.supplements) {
      if (item.keywords.some(k => lowerQuery.includes(k))) return item.answer;
    }
    
    // Check training
    for (const item of TITAN_KNOWLEDGE.training) {
      if (item.keywords.some(k => lowerQuery.includes(k))) return item.answer;
    }
    
    // Random default
    return TITAN_KNOWLEDGE.defaults[Math.floor(Math.random() * TITAN_KNOWLEDGE.defaults.length)];
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMsg = { id: Date.now(), text: inputValue, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot thinking
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        text: findResponse(userMsg.text),
        isBot: true
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <div className={styles.chatContainer}>
      {!isOpen && (
        <button className={styles.chatButton} onClick={() => setIsOpen(true)}>
          <span>💬</span>
        </button>
      )}

      {isOpen && (
        <div className={styles.chatWindow}>
          <div className={styles.chatHeader}>
            <div className={styles.headerInfo}>
              <div className={styles.avatar}>T</div>
              <div className={styles.headerText}>
                <h3>Titan AI</h3>
                <span>Online</span>
              </div>
            </div>
            <button className={styles.closeButton} onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div className={styles.messages}>
            {messages.map(msg => (
              <div key={msg.id} className={`${styles.message} ${msg.isBot ? styles.botMessage : styles.userMessage}`}>
                {msg.text}
              </div>
            ))}
            {isTyping && <div className={styles.typing}>Titan is typing...</div>}
            <div ref={messagesEndRef} />
          </div>

          <div className={styles.inputArea}>
            <div className={styles.inputWrapper}>
              <input 
                type="text" 
                placeholder="Ask about supplements or training..." 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <button className={styles.sendButton} onClick={handleSend}>
              ✈
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
