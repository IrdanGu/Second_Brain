"use client";

import { useState } from "react";
import styles from "./UploadModal.module.css";

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function UploadModal({ isOpen, onClose }: UploadModalProps) {
    const [type, setType] = useState<"TEXT" | "PDF" | "LINK">("TEXT");
    const [content, setContent] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSuccess(false);

        const formData = new FormData();
        formData.append("type", type);
        if (title) formData.append("title", title);

        if (type === "TEXT" || type === "LINK") {
            formData.append("content", content);
        } else if (type === "PDF" && file) {
            formData.append("file", file);
        }

        try {
            const res = await fetch("/api/ingest", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    onClose();
                    setContent("");
                    setFile(null);
                    setTitle("");
                    setSuccess(false);
                }, 1200);
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error(error);
            alert("Failed to upload document.");
        } finally {
            setLoading(false);
        }
    };

    const typeIcons = {
        TEXT: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
        ),
        LINK: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
        ),
        PDF: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </svg>
        ),
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <button className={styles.closeBtn} onClick={onClose} id="modal-close-btn">&times;</button>

                <div className={styles.modalHeader}>
                    <div className={styles.modalIcon}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="url(#uploadGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <defs>
                                <linearGradient id="uploadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#6c5ce7" />
                                    <stop offset="100%" stopColor="#00d2ff" />
                                </linearGradient>
                            </defs>
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <h2 className={styles.heading}>Add Knowledge</h2>
                    <p className={styles.headingSubtext}>Feed your Second Brain with new information</p>
                </div>

                <div className={styles.tabs}>
                    {(["TEXT", "LINK", "PDF"] as const).map((t) => (
                        <button
                            key={t}
                            className={`${styles.tab} ${type === t ? styles.active : ""}`}
                            onClick={() => setType(t)}
                            id={`tab-${t.toLowerCase()}`}
                        >
                            {typeIcons[t]}
                            {t === "TEXT" ? "Text" : t === "LINK" ? "Link" : "PDF"}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className={styles.form} id="upload-form">
                    <div className={styles.inputGroup}>
                        <label>Title (Optional)</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Stoicism Notes"
                            id="upload-title"
                        />
                    </div>

                    {(type === "TEXT" || type === "LINK") && (
                        <div className={styles.inputGroup}>
                            <label>{type === "TEXT" ? "Content" : "URL"}</label>
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder={type === "TEXT" ? "Paste or write your notes here..." : "https://example.com/article"}
                                rows={type === "TEXT" ? 6 : 2}
                                required
                                id="upload-content"
                            />
                        </div>
                    )}

                    {type === "PDF" && (
                        <div className={styles.fileDrop}>
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={styles.fileIcon}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                            </svg>
                            <p className={styles.fileText}>
                                {file ? file.name : "Choose a PDF file"}
                            </p>
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                required
                                className={styles.fileInput}
                                id="upload-file"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className={`${styles.submitBtn} ${success ? styles.successBtn : ""}`}
                        disabled={loading}
                        id="upload-submit-btn"
                    >
                        {success ? (
                            <>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Saved!
                            </>
                        ) : loading ? (
                            <>
                                <div className={styles.spinner} />
                                Processing...
                            </>
                        ) : (
                            "Save to Brain"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
