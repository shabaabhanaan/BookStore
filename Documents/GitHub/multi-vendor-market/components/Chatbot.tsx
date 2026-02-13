"use client";

import { useState, useRef, useEffect } from "react";

type Message = {
    id: string;
    text: string;
    sender: "user" | "bot";
};

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: "1", text: "Welcome to Zeoraz Support. How can I assist you with your acquisition today?", sender: "bot" }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), text: input, sender: "user" };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        // Simulate bot thinking
        setTimeout(() => {
            let botResponse = "I apologize, I am currently processing high volumes of data. Please try again later.";
            const lowerInput = userMsg.text.toLowerCase();

            if (lowerInput.includes("hello") || lowerInput.includes("hi") || lowerInput.includes("hey")) {
                botResponse = "Greetings. Ready to initiate a transaction?";
            } else if (lowerInput.includes("shipping") || lowerInput.includes("delivery") || lowerInput.includes("track")) {
                botResponse = "We offer global expedited shipping. Premium members receive 24-hour dispatch priority.";
            } else if (lowerInput.includes("return") || lowerInput.includes("refund")) {
                botResponse = "Our SafeTrade Guarantee ensures 30-day hassle-free returns on all verified verified artifacts.";
            } else if (lowerInput.includes("sell") || lowerInput.includes("vendor") || lowerInput.includes("merchant")) {
                botResponse = "Join our elite vendor network via the 'Become a Seller' portal in your dashboard.";
            } else if (lowerInput.includes("price") || lowerInput.includes("cost") || lowerInput.includes("expensive")) {
                botResponse = "All prices are dynamically updated based on global market value and asset scarcity.";
            } else if (lowerInput.includes("help") || lowerInput.includes("support")) {
                botResponse = "I can assist with orders, shipping, returns, and account status. What do you need?";
            } else {
                botResponse = "I understand. Would you like me to connect you with a human specialist?";
            }

            setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: botResponse, sender: "bot" }]);
            setIsTyping(false);
        }, 1500);
    };

    return (
        <>
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-all z-[100] border border-white/10 group"
            >
                {isOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:rotate-12 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-[85vw] sm:w-80 md:w-96 h-[500px] glass-panel rounded-3xl flex flex-col border border-white/10 shadow-3xl z-[100] animate-fade-up overflow-hidden backdrop-blur-xl">
                    {/* Header */}
                    <div className="p-4 border-b border-white/5 bg-white/5 flex items-center gap-3">
                        <div className="relative">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse absolute top-0 right-0"></div>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">Z</div>
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-sm">Zeoraz Assistant</h3>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-medium">System Online</p>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/10">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${msg.sender === "user"
                                        ? "bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-600/10"
                                        : "bg-white/10 text-gray-200 rounded-tl-none border border-white/5 backdrop-blur-sm"
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white/10 text-gray-200 rounded-2xl rounded-tl-none border border-white/5 p-3 flex gap-1 items-center">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-black/20">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your inquiry..."
                                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500/50 focus:bg-white/10 transition"
                            />
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={!input.trim()}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                                </svg>
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
