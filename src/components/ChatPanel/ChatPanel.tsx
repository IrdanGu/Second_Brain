"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./ChatPanel.module.css";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
}

interface ChatPanelProps {
    discoverTrigger?: number;
}

export default function ChatPanel({ discoverTrigger }: ChatPanelProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showWelcome, setShowWelcome] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    useEffect(() => {
        // Proactive reminder on mount
        const fetchGreeting = async () => {
            try {
                const res = await fetch("/api/discover");
                const data = await res.json();
                if (data.response && !data.response.includes("haven't added any notes")) {
                    setShowWelcome(false);
                    setMessages([
                        { id: "1", role: "assistant", content: `✨ **A forgotten insight from your notes:**\n\n${data.response}` }
                    ]);
                }
            } catch {
                // silently fail and keep welcome screen
            }
        };
        fetchGreeting();
    }, []);

    useEffect(() => {
        if (discoverTrigger && discoverTrigger > 0) {
            handleDiscover();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [discoverTrigger]);

    const handleDiscover = async () => {
        if (loading) return;
        setShowWelcome(false);
        const userMsg: Message = { id: Date.now().toString(), role: "user", content: "✨ Surprise me with a forgotten idea..." };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            const res = await fetch("/api/discover");
            const data = await res.json();

            const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: data.response || data.error || "No response received." };
            setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
            console.error(error);
            const errorMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: "Sorry, I ran into an error discovering insights." };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;
        setShowWelcome(false);

        const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: userMsg.content }),
            });
            const data = await res.json();

            const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: data.response || data.error || "No response received." };
            setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
            console.error(error);
            const errorMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: "Sorry, I ran into an error retrieving your context." };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.chatPanel}>
            <div className={styles.messagesContainer}>
                {showWelcome && messages.length === 0 && (
                    <div className={styles.welcomeContainer}>
                        <div className={styles.welcomeIcon}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="url(#welcomeGrad)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                                <defs>
                                    <linearGradient id="welcomeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#6c5ce7" />
                                        <stop offset="100%" stopColor="#00d2ff" />
                                    </linearGradient>
                                </defs>
                                <circle cx="12" cy="12" r="10" />
                                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                                <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2" />
                                <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2" />
                            </svg>
                        </div>
                        <h1 className={styles.welcomeTitle}>Welcome to your Second Brain</h1>
                        <p className={styles.welcomeSubtitle}>
                            Ask me anything about your notes, PDFs, and saved links.
                            I&apos;ll help you discover connections and forgotten insights.
                        </p>
                        <div className={styles.suggestions}>
                            <button className={styles.suggestion} onClick={() => { setInput("What are the key ideas I've been exploring?"); setShowWelcome(false); }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                What ideas have I explored?
                            </button>
                            <button className={styles.suggestion} onClick={() => { setInput("Summarize my recent notes"); setShowWelcome(false); }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                Summarize my notes
                            </button>
                            <button className={styles.suggestion} onClick={handleDiscover}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                                Discover forgotten insights
                            </button>
                        </div>
                    </div>
                )}

                {messages.map(msg => (
                    <div key={msg.id} className={`${styles.messageWrapper} ${msg.role === "user" ? styles.userWrapper : styles.assistantWrapper}`}>
                        {msg.role === "assistant" && (
                            <div className={styles.avatar}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 2c-2.76 0-5 4.48-5 10s2.24 10 5 10" />
                                    <line x1="2" y1="12" x2="22" y2="12" />
                                </svg>
                            </div>
                        )}
                        <div className={`${styles.bubble} ${msg.role === "user" ? styles.userBubble : styles.assistantBubble}`}>
                            {(msg.content ?? "").split('\n').map((line, i, arr) => (
                                <span key={i}>
                                    {line}
                                    {i < arr.length - 1 && <br />}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className={`${styles.messageWrapper} ${styles.assistantWrapper}`}>
                        <div className={styles.avatar}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 2c-2.76 0-5 4.48-5 10s2.24 10 5 10" />
                                <line x1="2" y1="12" x2="22" y2="12" />
                            </svg>
                        </div>
                        <div className={`${styles.bubble} ${styles.assistantBubble} ${styles.loadingBubble}`}>
                            <div className={styles.dot} />
                            <div className={styles.dot} />
                            <div className={styles.dot} />
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <div className={styles.inputArea}>
                <form onSubmit={handleSend} className={styles.form} id="chat-form">
                    <input
                        type="text"
                        className={styles.input}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your second brain..."
                        id="chat-input"
                    />
                    <button type="submit" className={styles.sendBtn} disabled={!input.trim() || loading} id="send-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                    </button>
                </form>
                <p className={styles.disclaimer}>Second Brain uses AI to search your notes. Responses are based on your saved knowledge.</p>
            </div>
        </div>
    );
}
