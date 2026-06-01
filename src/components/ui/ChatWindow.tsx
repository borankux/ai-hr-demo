import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Send } from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface ChatMessage {
  role: 'hr' | 'candidate' | 'ai';
  content: string;
  timestamp: string;
  channel?: 'email' | 'wechat' | 'linkedin' | 'phone';
}

interface ChatWindowProps {
  messages: ChatMessage[];
  header?: ReactNode;
}

const roleStyles: Record<ChatMessage['role'], { container: string; bubble: string; align: string }> = {
  hr: {
    container: 'justify-end',
    bubble: 'bg-gradient-to-r from-blue-600/80 to-blue-500/80 text-white rounded-2xl rounded-br-sm',
    align: 'text-right',
  },
  candidate: {
    container: 'justify-start',
    bubble: 'bg-white/[0.07] text-gray-200 rounded-2xl rounded-bl-sm',
    align: 'text-left',
  },
  ai: {
    container: 'justify-start',
    bubble: 'bg-gradient-to-r from-purple-600/30 to-cyan-600/30 border border-purple-500/20 text-gray-200 rounded-2xl rounded-bl-sm',
    align: 'text-left',
  },
};

export default function ChatWindow({ messages, header }: ChatWindowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const bubbles = containerRef.current.querySelectorAll('.chat-bubble');
      gsap.fromTo(
        bubbles,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          stagger: 0.04,
          duration: 0.3,
          ease: 'power2.out',
        }
      );
    },
    { scope: containerRef, dependencies: [messages.length] }
  );

  return (
    <div className="flex flex-col h-full rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
      {/* Header */}
      {header && (
        <div className="flex items-center px-5 py-3 border-b border-white/10 bg-white/[0.03]">
          {header}
        </div>
      )}

      {/* Messages */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
      >
        {messages.map((msg, i) => {
          const style = roleStyles[msg.role];
          return (
            <div key={i} className={`flex ${style.container}`}>
              <div className={`max-w-[75%] ${style.align}`}>
                {/* Role label */}
                <p className="text-[10px] text-gray-500 mb-1 px-1 capitalize">
                  {msg.role === 'ai' ? 'AI Assistant' : msg.role.toUpperCase()}
                  {msg.channel && (
                    <span className="ml-1 text-gray-600">via {msg.channel}</span>
                  )}
                </p>
                <div className={`chat-bubble px-4 py-2.5 ${style.bubble}`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                </div>
                <p className="text-[10px] text-gray-600 mt-1 px-1">
                  {msg.timestamp}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar (demo) */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-white/[0.03]">
        <input
          type="text"
          placeholder="Type a message..."
          className="flex-1 bg-white/[0.05] border border-white/10 rounded-xl px-4 py-2 text-sm text-gray-200 placeholder-gray-600 outline-none focus:border-blue-500/50 transition-colors"
          readOnly
        />
        <button className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white opacity-60 cursor-not-allowed">
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
