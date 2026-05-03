import React, { useState, useRef, useEffect } from "react";
import { 
  BrainCircuit, 
  ChevronDown, 
  Copy, 
  Check, 
  User, 
  Bot,
  Send,
  ArrowLeft
} from 'lucide-react';
import ReactMarkdown from 'react-markdown'; 
import remarkGfm from 'remark-gfm';
import DEEPSEEK_ICON from "../deliverables/DeepSeek_logo_icon.png";
import GPT_ICON from "../deliverables/chatgpt-logo-chat-gpt-icon-on-green-background-free-vector.jpg";
import WAITING_MUSIC from "../deliverables/harry_potter_theme.mp3";

import MY_TITLE_ICON from "../deliverables/clipart1569916.png"; 
import MY_USER_ICON from "../deliverables/572-5726150_svg-transparent-stock-dementor-drawing-anime-cute-harry-removebg-preview.png";
import MY_BOT_ICON from "../deliverables/bot.jpg";
import star from "../deliverables/star.gif";
import dementor from "../deliverables/dementor.gif";

// model names
const MODEL_DEEPSEEK = "deepseek-v3.1:671b-cloud";
const MODEL_GPT = "gpt-oss:120b-cloud";

const getModelIcon = (name, size = "w-5 h-5") => {
  if (name === MODEL_DEEPSEEK) return <img src={DEEPSEEK_ICON} alt="DeepSeek" className={`${size} object-contain`} />;
  if (name === MODEL_GPT) return <img src={GPT_ICON} alt="GPT-OSS" className={`${size} object-contain`} />;
  return <Bot alt="Bot" className={`${size} object-contain`} />; 
};

const CodeWithLineNumbers = ({ code, textColor = "text-gray-300" }) => {
  const lines = code ? code.split("\n") : [];
  return (
    <div className="flex gap-4 font-mono text-sm leading-relaxed overflow-x-auto">
      <div className="flex flex-col text-right select-none text-gray-600/50 min-w-[1.5rem]">
        {lines.map((_, i) => <span key={i}>{i + 1}.</span>)}
      </div>
      <div className={`flex flex-col whitespace-pre ${textColor}`}>
        {lines.map((line, i) => <span key={i} className="min-h-[1.5em]">{line || " "}</span>)}
      </div>
    </div>
  );
};

const InputPill = ({ 
  inputAssembly, 
  setInputAssembly, 
  onKeyDown, 
  handleSubmit, 
  modelOpen, 
  setModelOpen, 
  selectedModel, 
  handleSelectModel, 
  textareaRef, 
  variant,
  isLoading
}) => {
  return (
    <div 
      className={`relative w-full group transition-all duration-500 ${variant === 'fixed' ? 'max-w-3xl mx-auto' : ''}`}
      style={{ boxShadow: "0 0 40px -10px rgba(168, 85, 247, 0.15)" }}
    >
      <div className={`w-full flex items-end bg-black border border-purple-900/60 rounded-3xl px-6 py-4 transition-all duration-300 focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500/50 ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
        
        <textarea
          ref={textareaRef}
          value={inputAssembly}
          onChange={(e) => setInputAssembly(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          disabled={isLoading}
          className="flex-1 bg-transparent border-none outline-none text-gray-300 placeholder:text-gray-500 resize-none py-0 overflow-hidden font-mono text-sm mb-1 disabled:bg-transparent"
          placeholder="Type or paste input here..."
          style={{ minHeight: '1.5rem', maxHeight: '150px' }} 
        />

        <div className="w-px h-6 bg-gray-800 mx-4 mb-1"></div>

        <div className="flex items-center gap-3 mb-0.5">
          <div className="relative shrink-0">
            <button
              onClick={() => setModelOpen(!modelOpen)}
              disabled={isLoading}
              className="flex items-center gap-2 text-white font-semibold hover:text-purple-300 transition-colors text-sm"
            >
              {getModelIcon(selectedModel)}
              <span className="max-w-[120px] truncate">{selectedModel}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${modelOpen ? 'rotate-180' : ''}`} />
            </button>

            {modelOpen && (
              <div className={`absolute right-0 w-64 bg-black border border-gray-800 rounded-xl overflow-hidden shadow-2xl shadow-purple-900/20 z-50 p-1 ${variant === 'fixed' ? 'bottom-full mb-4' : 'top-full mt-4'}`}>
                <button onClick={() => handleSelectModel(MODEL_DEEPSEEK)} className="w-full flex items-center gap-3 px-3 py-3 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors rounded-lg group">
                  <img src={DEEPSEEK_ICON} alt="DeepSeek" className="w-5 h-5 object-contain opacity-80 group-hover:opacity-100" />
                  <span className="truncate">{MODEL_DEEPSEEK}</span>
                </button>
                <button onClick={() => handleSelectModel(MODEL_GPT)} className="w-full flex items-center gap-3 px-3 py-3 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors rounded-lg group">
                  <img src={GPT_ICON} alt="GPT-OSS" className="w-5 h-5 object-contain opacity-80 group-hover:opacity-100" />
                  <span className="truncate">{MODEL_GPT}</span>
                </button>
              </div>
            )}
          </div>

          {inputAssembly.trim().length > 0 && !isLoading && (
            <button onClick={handleSubmit} className="p-1 text-purple-500 hover:text-purple-300 transition-colors animate-fade-in">
              <Send className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const HistoryItem = ({ item }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(item.generatedC);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in mb-12 border-b border-white/5 pb-12 last:border-0 last:pb-0">
      
      {/* User Input Section */}
      <div className="relative w-full">
        <div className="relative group rounded-2xl p-[1px] bg-gradient-to-br from-teal-500 via-cyan-500 to-transparent w-full">
            <div className="bg-black/90 backdrop-blur-sm rounded-2xl p-6 min-h-[100px]">
                <CodeWithLineNumbers code={item.assembly} textColor="text-teal-100/90" />
            </div>
        </div>
        <div className="absolute -right-12 top-0 hidden md:block">
           <div className="text">
              <img src={MY_USER_ICON} alt="User" className="w-12 h-12" />
           </div>
        </div>
      </div>

      <div className="relative w-full">
        <div className="absolute -left-12 top-0 hidden md:block">
            <div className="text-purple-500 bg-purple-500/10 p-2 rounded-full border border-purple-500/20">
                <Bot className="w-7 h-7" />
            </div>
        </div>
        <div className="relative group rounded-2xl p-[1px] bg-gradient-to-br from-purple-600 via-pink-500 to-transparent shadow-2xl shadow-purple-900/10 w-full">
            <div className="bg-[#0b0b0f] rounded-2xl overflow-hidden min-h-[200px] relative">
                <div className="flex items-center justify-between px-6 py-4 bg-white/5 border-b border-white/5">
                    <div className="flex items-center gap-2 text-purple-300">
                        {getModelIcon(item.model, "w-4 h-4")}
                        <span className="text-sm font-semibold tracking-wide truncate max-w-[200px] sm:max-w-xs">{item.model}</span>
                    </div>
                    <button onClick={handleCopy} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 text-gray-400 hover:text-white transition-all text-xs border border-white/10">
                        {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                        {copied ? "Copied" : "Copy Output"}
                    </button>
                </div>
                <div className="p-6">
                    <div className="text-purple-100/90 font-sans text-sm leading-relaxed">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]} 
                          components={{
                            h1: ({node, ...props}) => <h1 className="text-2xl font-bold mt-6 mb-4 text-purple-300" {...props} />,
                            h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-5 mb-3 text-purple-300" {...props} />,
                            h3: ({node, ...props}) => <h3 className="text-lg font-bold mt-4 mb-2 text-purple-300" {...props} />,
                            p: ({node, ...props}) => <p className="mb-4 last:mb-0" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 space-y-1" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-4 space-y-1" {...props} />,
                            li: ({node, ...props}) => <li className="pl-1" {...props} />,
                            a: ({node, ...props}) => <a className="text-cyan-400 hover:underline" {...props} />,
                            strong: ({node, ...props}) => <strong className="font-bold text-white" {...props} />,
                            code: ({node, inline, ...props}) => 
                              inline 
                                ? <code className="bg-purple-900/30 text-purple-200 px-1.5 py-0.5 rounded text-xs font-mono" {...props} />
                                : <div className="bg-black/60 p-4 rounded-lg overflow-x-auto my-4 border border-white/10"><code className="block font-mono text-sm text-teal-100/90 whitespace-pre" {...props} /></div>,
                            blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-purple-500 pl-4 italic text-gray-400 my-4" {...props} />,
                            
                            // table styling
                            table: ({node, ...props}) => (
                              <div className="overflow-x-auto my-6 rounded-lg border border-white/10">
                                <table className="w-full text-left border-collapse" {...props} />
                              </div>
                            ),
                            thead: ({node, ...props}) => <thead className="bg-purple-900/20 text-purple-300 border-b border-white/10" {...props} />,
                            tbody: ({node, ...props}) => <tbody className="divide-y divide-white/5" {...props} />,
                            tr: ({node, ...props}) => <tr className="hover:bg-white/5 transition-colors" {...props} />,
                            th: ({node, ...props}) => <th className="px-4 py-3 font-semibold text-sm whitespace-nowrap" {...props} />,
                            td: ({node, ...props}) => <td className="px-4 py-3 text-sm text-gray-300 align-top" {...props} />
                          }}
                        >
                          {item.generatedC}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default function CodeReverserChat() {
  const [modelOpen, setModelOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Select model");
  const [inputAssembly, setInputAssembly] = useState("");
  const [history, setHistory] = useState([]);
  const [stage, setStage] = useState("initial"); 
  const [isLoading, setIsLoading] = useState(false);
  
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputAssembly]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [history, isLoading]);

  // AUDIO LOGIC
  useEffect(() => {

    audioRef.current = new Audio(WAITING_MUSIC);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.5; // 50% volume
    
    // Cleanup when component unmounts
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // 2. Play or pause based on isLoading state
  useEffect(() => {
    if (!audioRef.current) return;

    if (isLoading) {
      audioRef.current.play().catch(err => console.log("Audio play blocked by browser:", err));
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0; // Reset to beginning of track
    }
  }, [isLoading]);
 

  const handleSelectModel = (m) => {
    setSelectedModel(m);
    setModelOpen(false);
  };
 
  // connected with back
  const handleSubmit = async () => {
    if (!selectedModel || selectedModel === "Select model" || !inputAssembly.trim()) {
        if(selectedModel === "Select model") alert("Please select a model first.");
        return;
    }

    const currentInput = inputAssembly;
    
    setStage("result");
    setIsLoading(true); // <TRIGGER THE MUSIC TO START
    setInputAssembly("");

    try {
      const response = await fetch('http://localhost:8000/api/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          scenario: currentInput,       
          model_name: selectedModel     
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const backendOutput = data.final_recommendation || "No recommendation received.";

      const newEntry = {
        id: Date.now(),
        assembly: currentInput,
        generatedC: backendOutput, 
        model: selectedModel
      };

      setHistory(prev => [...prev, newEntry]);
      
    } catch (error) {
      console.error("Failed to fetch from backend:", error);
      const errorEntry = {
        id: Date.now(),
        assembly: currentInput,
        generatedC: `**Error connecting to backend:** ${error.message}\n\nMake sure your FastAPI server is running and CORS is configured.`,
        model: selectedModel
      };
      setHistory(prev => [...prev, errorEntry]);
    } finally {
      setIsLoading(false); // TRIGGER THE MUSIC TO STOP
    }
  };

  const handleBackToSearch = () => {
    setHistory([]);
    setInputAssembly("");
    setStage("initial");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading) {
        handleSubmit();
      }
    }
  };
  
  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-purple-500/30">
      
      <header className="flex items-center justify-between px-8 py-6 z-40 bg-black/80 backdrop-blur-md sticky top-0 border-b border-white/5">
        <div className="flex items-center gap-3">
          <img src={star} alt="Wand" className="w-16 h-16" />
          <h1 className="text-xs font-bold tracking-wide text-gray-200 uppercase">
            Your patronum
          </h1>
        </div>
        <nav className="hidden sm:flex items-center gap-8 text-gray-600 text-sm font-medium">
          <span className="cursor-not-allowed">Features</span>
          <span className="cursor-not-allowed">Pricing</span>
          <span className="cursor-not-allowed">Docs</span>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 relative">
        
        {stage === 'result' && (
            <div className="absolute top-0 left-0 right-0 h-[500px] bg-purple-900/10 blur-[100px] pointer-events-none" />
        )}

        <div className="w-full max-w-4xl flex flex-col items-center animate-fade-in z-10 pt-10">
          
          {stage === "initial" && (
            <div className="w-full flex flex-col items-center mt-20">
              <div className="flex items-center gap-4 mb-12">
                <div className="relative">
                  <div className="absolute inset-0 blur-xl bg-purple-600/30 rounded-full"></div>
                  <img src={MY_TITLE_ICON} alt="Title" className="w-40 h-40 text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-400 relative z-10" color="#a855f7" />
                </div>
                <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-white text-center">
                  THE DEMENTOR OF VICTIM ECHOS
                </h2>
              </div>
              
              <div className="w-full max-w-3xl">
                <InputPill 
                    inputAssembly={inputAssembly}
                    setInputAssembly={setInputAssembly}
                    onKeyDown={onKeyDown}
                    handleSubmit={handleSubmit}
                    modelOpen={modelOpen}
                    setModelOpen={setModelOpen}
                    selectedModel={selectedModel}
                    handleSelectModel={handleSelectModel}
                    textareaRef={textareaRef}
                    variant="default"
                    isLoading={isLoading} 
                />
              </div>
            </div>
          )}

          {stage === "result" && (
            <div className="w-full max-w-3xl flex flex-col pb-40">
              
              <div className="w-full flex justify-start mb-8">
                <button 
                  onClick={handleBackToSearch}
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm px-3 py-2 rounded-lg hover:bg-white/5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to start
                </button>
              </div>

              {history.map((item) => (
                <HistoryItem key={item.id} item={item} />
              ))}

              {isLoading && (
                <div className="w-full flex flex-col items-center justify-center py-12 animate-pulse gap-4">
                  <img src={dementor} alt="loading" className="w-10 h-10 text-purple-500 animate-spin"/>
                  <p className="text-gray-500 font-mono text-sm tracking-widest uppercase">Expecto Patronum is being cast...</p>
                </div>
              )}
              
              <div ref={messagesEndRef} />

              <div className="fixed bottom-10 left-0 right-0 px-4 z-50 pointer-events-none">
                  <div className="pointer-events-auto">
                    <InputPill 
                        inputAssembly={inputAssembly}
                        setInputAssembly={setInputAssembly}
                        onKeyDown={onKeyDown}
                        handleSubmit={handleSubmit}
                        modelOpen={modelOpen}
                        setModelOpen={setModelOpen}
                        selectedModel={selectedModel}
                        handleSelectModel={handleSelectModel}
                        textareaRef={textareaRef}
                        variant="fixed"
                        isLoading={isLoading} 
                    />
                  </div>
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  );
}