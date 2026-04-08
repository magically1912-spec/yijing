import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Moon, 
  Sun, 
  MessageSquare, 
  History, 
  Sparkles, 
  Coins, 
  Calendar,
  Loader2,
  X,
  Copy,
  Check
} from 'lucide-react';
import { HexagramDisplay } from './components/HexagramDisplay';
import { CoinToss } from './components/CoinToss';
import { HEXAGRAMS } from './constants';
import { interpretIChing } from './services/gemini';
import { cn } from './lib/utils';
import ReactMarkdown from 'react-markdown';

type Tab = 'iching' | 'chat' | 'history';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('iching');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [question, setQuestion] = useState("");
  const [ichingResult, setIchingResult] = useState<any>(null);
  const [interpretation, setInterpretation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("正在参透天机...");
  const [copied, setCopied] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'master', content: string}[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Load chat history on mount
  useEffect(() => {
    const saved = localStorage.getItem('chat_history');
    if (saved) {
      try {
        setChatMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load chat history", e);
      }
    }
  }, []);

  // Save chat history whenever it changes
  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(chatMessages.slice(-10)));
  }, [chatMessages]);

  useEffect(() => {
    if (isLoading) {
      const messages = [
        "正在参透天机...",
        "正在推演五行...",
        "正在查阅易经...",
        "正在感应宇宙能量...",
        "大师正在冥想...",
        "正在拨开迷雾...",
        "正在寻找答案..."
      ];
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % messages.length;
        setLoadingMessage(messages[i]);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleChatSubmit = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setChatInput("");
    setChatMessages(prev => {
      const newMessages: { role: 'user' | 'master', content: string }[] = [...prev, { role: 'user', content: userMsg }];
      return newMessages.slice(-10); // Keep last 10 messages
    });
    setIsChatLoading(true);

    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      
      const prompt = `
        你是一位精通中国传统命理（易经、八字、风水）的 AI 大师。
        用户的问题是: "${userMsg}"
        请根据中国古老的智慧，提供富有洞察力、慈悲且睿智的回答。
        语气要专业、深邃且富有启发性。请使用中文回答。
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const masterMsg = response.text;
      setChatMessages(prev => {
        const newMessages: { role: 'user' | 'master', content: string }[] = [...prev, { role: 'master', content: masterMsg }];
        return newMessages.slice(-10); // Keep last 10 messages
      });
    } catch (error) {
      console.error(error);
      setChatMessages(prev => [...prev, { role: 'master', content: "抱歉，天机难测，请稍后再试。" }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleIChingComplete = async (lines: number[]) => {
    const binary = lines.map(l => (l === 7 || l === 9 ? '1' : '0')).join('');
    const changingLines = lines.map((l, i) => (l === 6 || l === 9 ? i + 1 : null)).filter(Boolean) as number[];
    
    const hexagram = HEXAGRAMS.find(h => h.binary === binary);
    if (!hexagram) return;

    setIchingResult({ ...hexagram, changingLines });
    setIsLoading(true);
    try {
      const result = await interpretIChing(hexagram, question || "通用指引");
      setInterpretation(result);
    } catch (error) {
      console.error(error);
      setInterpretation("获取解读失败，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setIchingResult(null);
    setInterpretation(null);
    setQuestion("");
    setIsLoading(false);
  };

  const handleCopy = async (text: string, idx?: number) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (idx !== undefined) {
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 2000);
      } else {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleTabChange = (tab: Tab) => {
    if (interpretation) {
      reset();
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen transition-colors duration-500">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-[100] bg-white/80 dark:bg-cosmic-900/80 backdrop-blur-md border-b border-gold-500/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gold-500 rounded-xl flex items-center justify-center shadow-lg transform rotate-3">
              <Compass className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-stone-800 dark:text-paper-50">
              易经<span className="text-gold-500">命理</span>
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => handleTabChange('iching')}
              className={cn("text-sm font-medium transition-colors", activeTab === 'iching' ? "text-gold-500" : "text-stone-500 dark:text-paper-300 hover:text-gold-500")}
            >
              易经起卦
            </button>
            <button 
              onClick={() => handleTabChange('chat')}
              className={cn("text-sm font-medium transition-colors", activeTab === 'chat' ? "text-gold-500" : "text-stone-500 dark:text-paper-300 hover:text-gold-500")}
            >
              大师咨询
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-gold-500/10 transition-colors text-gold-500"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-20 px-4 max-w-4xl mx-auto min-h-screen">
        <AnimatePresence mode="wait">
          {(isLoading && !interpretation) ? (
            <motion.div
              key="loading-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32 gap-12"
            >
              <div className="relative">
                {/* Outer Ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                  className="w-48 h-48 border border-gold-500/20 rounded-full flex items-center justify-center"
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-gold-500 rounded-full shadow-[0_0_10px_#d4af37]" />
                </motion.div>
                
                {/* Middle Ring */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ repeat: Infinity, duration: 7, ease: "linear" }}
                  className="absolute inset-4 border border-gold-500/10 rounded-full"
                >
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 bg-gold-500/60 rounded-full" />
                </motion.div>

                {/* Inner Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      opacity: [0.5, 1, 0.5]
                    }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <Compass size={48} className="text-gold-500" />
                  </motion.div>
                </div>
              </div>

              <div className="text-center space-y-4">
                <motion.h2 
                  key={loadingMessage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-2xl font-serif text-stone-800 dark:text-paper-50"
                >
                  {loadingMessage}
                </motion.h2>
                <p className="text-stone-400 dark:text-paper-400 italic max-w-xs mx-auto">
                  天机流转，因果交织。大师正在为您拨开迷雾，请静候片刻...
                </p>
              </div>

              <div className="flex gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ 
                      scale: [1, 1.5, 1],
                      opacity: [0.3, 1, 0.3]
                    }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 1, 
                      delay: i * 0.2 
                    }}
                    className="w-2 h-2 bg-gold-500 rounded-full"
                  />
                ))}
              </div>
            </motion.div>
          ) : !interpretation ? (
            <motion.div
              key={`input-${activeTab}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-8 md:p-12 mb-8"
            >
              {activeTab === 'iching' && (
                <div className="flex flex-col gap-8">
                  <div className="text-center space-y-2">
                    <h2 className="text-3xl font-bold text-stone-800 dark:text-paper-50">易经起卦</h2>
                    <p className="text-stone-500 dark:text-paper-300">通过《易经》智慧寻求指引</p>
                  </div>

                  <div className="space-y-4">
                    <label className="text-sm font-medium text-stone-700 dark:text-paper-100">您想请教的问题是？</label>
                    <textarea 
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="例如：我这个月适合开始新的创业项目吗？"
                      className="w-full bg-white/50 dark:bg-cosmic-800/50 border border-gold-500/20 rounded-2xl p-4 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-gold-500/50 transition-all resize-none"
                    />
                  </div>

                  <div className="py-8">
                    <CoinToss onComplete={handleIChingComplete} />
                  </div>
                </div>
              )}

              {activeTab === 'chat' && (
                <div className="flex flex-col h-[600px]">
                  <div className="text-center space-y-2 mb-8 relative">
                    <h2 className="text-3xl font-bold text-stone-800 dark:text-paper-50">AI 大师咨询</h2>
                    <p className="text-stone-500 dark:text-paper-300">与 AI 命理大师深度探讨您的命运</p>
                    {chatMessages.length > 0 && (
                      <button 
                        onClick={() => setChatMessages([])}
                        className="absolute right-0 top-0 text-xs text-stone-400 hover:text-red-500 transition-colors flex items-center gap-1"
                      >
                        <History size={12} />
                        清除记录
                      </button>
                    )}
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
                    {chatMessages.length === 0 && (
                      <div className="flex flex-col items-center justify-center h-full text-center gap-4 opacity-50 text-stone-500 dark:text-paper-300">
                        <Sparkles size={48} className="text-gold-500" />
                        <p>您可以向大师询问关于生活、事业或感情的任何问题。</p>
                      </div>
                    )}
                    {chatMessages.map((msg, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={cn(
                          "max-w-[80%] p-4 rounded-2xl relative group",
                          msg.role === 'user' 
                            ? "ml-auto bg-gold-500 text-white" 
                            : "mr-auto bg-white/50 dark:bg-cosmic-800/50 border border-gold-500/10"
                        )}
                      >
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                        
                        <button
                          onClick={() => handleCopy(msg.content, idx)}
                          className={cn(
                            "absolute top-2 right-2 p-1.5 rounded-md transition-all",
                            msg.role === 'user'
                              ? "bg-white/10 hover:bg-white/20 text-white/70"
                              : "bg-gold-500/5 hover:bg-gold-500/10 text-stone-400 hover:text-gold-500",
                            copiedIdx === idx && "opacity-100 text-green-500"
                          )}
                          title="复制内容"
                        >
                          {copiedIdx === idx ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </motion.div>
                    ))}
                    {isChatLoading && (
                      <div className="flex items-center gap-2 text-gold-500">
                        <Loader2 size={16} className="animate-spin" />
                        <span className="text-xs italic">大师正在参悟...</span>
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <input 
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleChatSubmit()}
                      placeholder="输入您的问题..."
                      className="w-full bg-white/50 dark:bg-cosmic-800/50 border border-gold-500/20 rounded-2xl p-4 pr-16 focus:outline-none focus:ring-2 focus:ring-gold-500/50 transition-all"
                    />
                    <button 
                      onClick={handleChatSubmit}
                      disabled={!chatInput.trim() || isChatLoading}
                      className="absolute right-2 top-2 bottom-2 bg-gold-500 text-white px-4 rounded-xl hover:bg-gold-600 transition-colors disabled:opacity-50"
                    >
                      发送
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={reset}
                  className="flex items-center gap-2 text-gold-500 hover:text-gold-600 font-medium"
                >
                  <X size={20} />
                  重新开始
                </button>
                <div className="flex items-center gap-2 text-stone-400 dark:text-paper-400 text-sm">
                  <History size={16} />
                  已保存至历史记录
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {/* Visual Result */}
                <div className="glass-card p-8 flex flex-col items-center justify-center gap-6">
                  {ichingResult && (
                    <>
                      <HexagramDisplay 
                        binary={ichingResult.binary} 
                        changingLines={ichingResult.changingLines}
                        size="lg" 
                      />
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-stone-800 dark:text-paper-50">{ichingResult.chineseName} {ichingResult.name}</h3>
                        <p className="text-gold-500 font-medium">{ichingResult.pinyin}</p>
                        <p className="text-xs text-stone-400 dark:text-paper-400 mt-2">Hexagram #{ichingResult.number}</p>
                      </div>
                    </>
                  )}
                </div>

                {/* AI Interpretation */}
                <div className="md:col-span-2 glass-card p-8 md:p-10 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Sparkles size={120} />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center text-white">
                          <MessageSquare size={18} />
                        </div>
                        <h3 className="text-xl font-bold">大师解读</h3>
                      </div>
                      
                      {interpretation && (
                        <button
                          onClick={() => handleCopy(interpretation)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                            copied 
                              ? "bg-green-500/10 text-green-600 border border-green-500/20" 
                              : "bg-gold-500/10 text-gold-600 border border-gold-500/20 hover:bg-gold-500/20"
                          )}
                        >
                          {copied ? (
                            <>
                              <Check size={14} />
                              已复制
                            </>
                          ) : (
                            <>
                              <Copy size={14} />
                              复制全文
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="prose prose-stone dark:prose-invert max-w-none">
                      <div className="text-stone-700 dark:text-paper-200 leading-relaxed">
                        <ReactMarkdown>
                          {interpretation || ""}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Mobile Nav */}
      <footer className="fixed bottom-0 left-0 right-0 z-[100] bg-white/80 dark:bg-cosmic-900/80 backdrop-blur-md border-t border-gold-500/10 md:hidden">
        <div className="flex justify-around items-center h-16">
          <button 
            onClick={() => handleTabChange('iching')}
            className={cn("flex flex-col items-center gap-1", activeTab === 'iching' ? "text-gold-500" : "text-stone-400 dark:text-paper-400")}
          >
            <Coins size={20} />
            <span className="text-[10px] font-medium">易经</span>
          </button>
          <button 
            onClick={() => handleTabChange('chat')}
            className={cn("flex flex-col items-center gap-1", activeTab === 'chat' ? "text-gold-500" : "text-stone-400 dark:text-paper-400")}
          >
            <MessageSquare size={20} />
            <span className="text-[10px] font-medium">咨询</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
