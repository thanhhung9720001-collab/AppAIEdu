import React, { useState, useEffect, useRef } from 'react';
import { createSocraticChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Chat, GenerateContentResponse } from '@google/genai';
import { Send, Code2, Bot, User, Trash2, BrainCircuit, GraduationCap, Baby, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface SocraticDebuggerProps {
  studyContext?: string;
}

const SocraticDebugger: React.FC<SocraticDebuggerProps> = ({ studyContext }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [mode, setMode] = useState<'mentor' | 'junior'>('mentor'); // 'mentor' or 'junior'
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Function to initialize chat, extracted to be reusable
  const initChat = (currentMode: 'mentor' | 'junior') => {
    const session = createSocraticChat(studyContext, currentMode);
    setChatSession(session);
    setMessages([]); // Clear previous messages when switching modes

    let initialText = '';

    if (currentMode === 'mentor') {
        if (studyContext) {
            initialText = 'Sư phụ đã xem qua tài liệu cậu vừa tải. Tóm tắt thì có vẻ ổn đấy, nhưng để xem cậu có thực sự hiểu bản chất không nhé? Sư phụ sẽ có vài câu hỏi phản biện ngay đây.';
            // Auto-trigger debate
            startDebate(session, "Hãy bắt đầu đặt câu hỏi phản biện về nội dung trên.");
        } else {
            initialText = 'Chào "Tấm chiếu mới"! Hôm nay bí bách chuyện gì? Code bug, bài tập khó, hay đang mông lung về định hướng? Cứ quăng hết vào đây, Sư phụ sẽ giúp cậu "khai sáng" (nhưng tự mà động não nhé, sư phụ không làm hộ đâu). 😎';
            setMessages([{
                id: 'init-mentor',
                role: 'model',
                text: initialText,
                timestamp: Date.now()
            }]);
        }
    } else {
        // Junior Mode
        if (studyContext) {
            initialText = 'Ui Tiền bối ơi! Em thấy tiền bối vừa học xong bài này xịn quá. Em cũng đang phải học môn này mà đọc slide giảng viên cứ như "vịt nghe sấm" 😭. Tiền bối giảng lại cho em mấy ý chính với được không ạ?';
             setMessages([{
                id: 'init-junior',
                role: 'model',
                text: initialText,
                timestamp: Date.now()
            }]);
        } else {
            initialText = 'Em chào Tiền bối ạ! 🤩 Em là sinh viên khóa dưới, nghe danh tiền bối học siêu giỏi đã lâu. Em đang ôn bài mà gặp mấy phần lý thuyết (hoặc bài tập) khoai quá. Tiền bối chỉ giáo cho em chút được không ạ? Em hứa sẽ lắng nghe chăm chú!';
            setMessages([{
                id: 'init-junior',
                role: 'model',
                text: initialText,
                timestamp: Date.now()
            }]);
        }
    }
  };

  // Run on mount and when studyContext changes. Mode changes are handled manually.
  useEffect(() => {
    initChat(mode);
  }, [studyContext]); // Don't add 'mode' here to avoid double init, handle mode change in toggle

  const handleModeChange = (newMode: 'mentor' | 'junior') => {
      if (newMode === mode) return;
      setMode(newMode);
      initChat(newMode);
  };

  const startDebate = async (session: Chat, prompt: string) => {
     setIsTyping(true);
     try {
       const result = await session.sendMessage({ message: prompt });
       const responseText = (result as GenerateContentResponse).text || "Sư phụ đang suy nghĩ câu hỏi khó...";
       
       setMessages(prev => [...prev, {
        id: 'init-debate-' + Date.now(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
       }]);
     } catch (e) {
       console.error(e);
     } finally {
       setIsTyping(false);
     }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const result = await chatSession.sendMessage({ message: userMsg.text });
      const responseText = (result as GenerateContentResponse).text || (mode === 'mentor' ? "Sư phụ đang bận chút..." : "Em đang load...");

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: 'Mạng lag quá. Thử lại xem nào.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col p-2 md:p-4">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
        <div className="text-center md:text-left">
             <h2 className={`text-2xl font-bold flex items-center justify-center md:justify-start gap-2 ${mode === 'mentor' ? 'text-orange-600' : 'text-blue-600'}`}>
                {mode === 'mentor' ? <GraduationCap className="w-8 h-8" /> : <Baby className="w-8 h-8" />}
                {mode === 'mentor' ? 'Sư phụ Socratic' : 'Đàn em khóa dưới'}
            </h2>
            <p className="text-gray-500 text-sm">
                {mode === 'mentor' 
                    ? 'Hỏi xoáy đáp xoay mọi vấn đề.' 
                    : 'Dạy lại kiến thức để nhớ lâu hơn (Feynman).'}
            </p>
        </div>

        {/* Toggle Switch */}
        <div className="bg-gray-100 p-1 rounded-xl flex shadow-inner">
            <button 
                onClick={() => handleModeChange('mentor')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    mode === 'mentor' 
                    ? 'bg-white text-orange-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
            >
                <BrainCircuit size={16} /> Sư Phụ
            </button>
            <button 
                onClick={() => handleModeChange('junior')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    mode === 'junior' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
            >
                <Sparkles size={16} /> Khóa Dưới
            </button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden flex flex-col">
        {/* Chat Area */}
        <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${mode === 'mentor' ? 'bg-orange-50/30' : 'bg-blue-50/30'}`}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-sm ${
                  msg.role === 'user'
                    ? (mode === 'mentor' ? 'bg-orange-500 text-white rounded-br-none' : 'bg-blue-600 text-white rounded-br-none')
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                }`}
              >
                <div className="flex items-center gap-2 mb-1 opacity-80 text-xs font-semibold uppercase">
                  {msg.role === 'user' ? <User size={12} /> : (mode === 'mentor' ? <Bot size={12} /> : <Baby size={12} />)}
                  {msg.role === 'user' ? (mode === 'mentor' ? 'Đệ tử' : 'Tiền bối') : (mode === 'mentor' ? 'Sư phụ' : 'Em khóa dưới')}
                </div>
                <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert' : ''}`}>
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-gray-200 shadow-sm flex items-center gap-2">
                {mode === 'mentor' ? <Bot size={16} className="text-orange-500" /> : <Baby size={16} className="text-blue-500" />}
                <span className="text-gray-400 text-sm italic">{mode === 'mentor' ? 'Sư phụ đang soi...' : 'Đàn em đang gãi đầu...'}</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100 flex gap-3 items-end">
          <button 
            onClick={() => initChat(mode)}
            className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
            title="Xóa chat"
          >
            <Trash2 size={20} />
          </button>
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={
                  mode === 'mentor' 
                  ? "Trả lời câu hỏi hoặc chia sẻ vấn đề..." 
                  : "Giảng bài cho em nó hiểu đi Tiền bối..."
              }
              className={`w-full max-h-32 min-h-[50px] p-3 pr-10 border border-gray-300 rounded-xl focus:ring-2 focus:border-transparent resize-none font-mono text-sm bg-gray-50 ${mode === 'mentor' ? 'focus:ring-orange-500' : 'focus:ring-blue-500'}`}
              rows={2}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className={`p-3 rounded-xl text-white shadow-md transition-all ${
              !input.trim() || isTyping
                ? 'bg-gray-300 cursor-not-allowed'
                : (mode === 'mentor' ? 'bg-orange-600 hover:bg-orange-700 hover:-translate-y-1' : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-1')
            }`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SocraticDebugger;