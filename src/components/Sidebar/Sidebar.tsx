"use client";

import styles from "./Sidebar.module.css";

interface SidebarProps {
    onOpenUpload: () => void;
    onDiscover: () => void;
}

export default function Sidebar({ onOpenUpload, onDiscover }: SidebarProps) {
    return (
        <aside className={styles.sidebar}>
            <div className={styles.header}>
                <div className={styles.logoContainer}>
                    <div className={styles.logoIcon}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="url(#brainGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <defs>
                                <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#6c5ce7" />
                                    <stop offset="100%" stopColor="#00d2ff" />
                                </linearGradient>
                            </defs>
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                            <path d="M12 2c-2.76 0-5 4.48-5 10s2.24 10 5 10" />
                            <path d="M12 2c2.76 0 5 4.48 5 10s-2.24 10-5 10" />
                            <line x1="2" y1="12" x2="22" y2="12" />
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10" />
                        </svg>
                    </div>
                    <h2 className={styles.brand}>Second Brain</h2>
                </div>
                <p className={styles.tagline}>Your AI knowledge companion</p>
            </div>

            <div className={styles.actions}>
                <button className={styles.addBtn} onClick={onOpenUpload} id="add-knowledge-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Knowledge
                </button>

                <button className={styles.discoverBtn} onClick={onDiscover} id="discover-insights-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                    Discover Insights
                </button>
            </div>

            <div className={styles.divider} />

            <div className={styles.navSections}>
                <h3 className={styles.sectionTitle}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    Recent Chats
                </h3>
                <ul className={styles.chatList}>
                    <li className={styles.chatItem}>
                        <span className={styles.chatDot} />
                        What is Stoicism?
                    </li>
                    <li className={styles.chatItem}>
                        <span className={styles.chatDot} />
                        React Compiler notes
                    </li>
                    <li className={styles.chatItem}>
                        <span className={styles.chatDot} />
                        Meeting summary July
                    </li>
                </ul>
            </div>

            <div className={styles.footer}>
                <div className={styles.statusIndicator}>
                    <span className={styles.statusDot} />
                    <span className={styles.statusText}>AI Ready</span>
                </div>
            </div>
        </aside>
    );
}
