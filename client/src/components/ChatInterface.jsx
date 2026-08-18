import { useState } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { sessionAPI } from '../services/api';

export default function ChatInterface({ projectId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages([...messages, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await sessionAPI.askQuestion(projectId, input);
      const aiMessage = {
        role: 'assistant',
        content: response.data.answer,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error asking question:', error);

      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#12141F] border border-[#232838] rounded-xl p-6 h-[600px] flex flex-col hover:border-[#343A52] transition-all">

      {/* Header */}
      <div className="border-b border-[#232838] pb-4 mb-4">
        <div className="flex items-center gap-3">

          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-[#2A3044] flex items-center justify-center">
            <Bot size={19} className="text-cyan-400" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#EDEFF7] flex items-center gap-2">
              Ask About This Project
              <Sparkles size={14} className="text-violet-400" />
            </h2>

            <p className="text-xs text-[#8A8FA3] mt-0.5">
              Your project context assistant
            </p>
          </div>

        </div>

        <p className="text-sm text-[#8A8FA3] mt-3">
          Ask questions about your code, decisions, or what you were working on.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">

        {messages.length === 0 ? (
          <div className="text-center py-10">

            <div className="mx-auto mb-4 h-14 w-14 rounded-xl bg-[#1A1D2A] border border-[#2A3044] flex items-center justify-center">
              <Bot size={27} className="text-cyan-400" />
            </div>

            <p className="text-[#EDEFF7] font-medium">
              Ask me anything about this project!
            </p>

            <p className="text-sm text-[#8A8FA3] mt-2">
              I can help you recall your coding context.
            </p>

            <div className="mt-6 space-y-2.5">

              <div className="bg-[#0A0C14] border border-[#232838] rounded-lg px-4 py-2.5 text-left">
                <p className="text-xs text-[#565B70] mb-1">
                  Example
                </p>
                <p className="text-sm text-[#B4B9CC] italic">
                  "What was I working on last session?"
                </p>
              </div>

              <div className="bg-[#0A0C14] border border-[#232838] rounded-lg px-4 py-2.5 text-left">
                <p className="text-xs text-[#565B70] mb-1">
                  Example
                </p>
                <p className="text-sm text-[#B4B9CC] italic">
                  "Why did I choose this approach?"
                </p>
              </div>

              <div className="bg-[#0A0C14] border border-[#232838] rounded-lg px-4 py-2.5 text-left">
                <p className="text-xs text-[#565B70] mb-1">
                  Example
                </p>
                <p className="text-sm text-[#B4B9CC] italic">
                  "What are the current blockers?"
                </p>
              </div>

            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${
                msg.role === 'user'
                  ? 'justify-end'
                  : 'justify-start'
              }`}
            >

              {/* Assistant Avatar */}
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-[#2A3044] flex items-center justify-center flex-shrink-0">
                  <Bot size={17} className="text-cyan-400" />
                </div>
              )}

              {/* Message */}
              <div
                className={`max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] font-medium'
                    : 'bg-[#1A1D2A] border border-[#2A3044] text-[#B4B9CC]'
                }`}
              >
                {msg.content}
              </div>

              {/* User Avatar */}
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-[#232838] border border-[#343A52] flex items-center justify-center flex-shrink-0">
                  <User size={17} className="text-[#B4B9CC]" />
                </div>
              )}

            </div>
          ))
        )}

        {/* Loading */}
        {loading && (
          <div className="flex gap-3">

            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-[#2A3044] flex items-center justify-center">
              <Bot size={17} className="text-cyan-400" />
            </div>

            <div className="bg-[#1A1D2A] border border-[#2A3044] rounded-xl px-4 py-3">
              <div className="flex gap-1.5 items-center h-4">
                <div className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" />

                <div
                  className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.1s' }}
                />

                <div
                  className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                />
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="flex gap-2 pt-3 border-t border-[#232838]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="flex-1 px-4 py-2.5 bg-[#0A0C14] border border-[#232838] rounded-lg text-[#EDEFF7] placeholder-[#565B70] focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 outline-none transition-all text-sm"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-11 h-11 flex items-center justify-center rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400 text-[#0A0C14] hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_-8px_rgba(139,92,246,0.7)]"
        >
          <Send size={17} />
        </button>
      </form>

    </div>
  );
}