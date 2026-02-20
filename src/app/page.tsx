"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar/Sidebar";
import ChatPanel from "@/components/ChatPanel/ChatPanel";
import UploadModal from "@/components/UploadModal/UploadModal";
import styles from "./page.module.css";

export default function Home() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [discoverTrigger, setDiscoverTrigger] = useState(0);

  return (
    <div className={styles.appContainer}>
      <Sidebar
        onOpenUpload={() => setIsUploadOpen(true)}
        onDiscover={() => setDiscoverTrigger(Date.now())}
      />

      <main className={styles.mainContent}>
        <ChatPanel discoverTrigger={discoverTrigger} />
      </main>

      <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} />
    </div>
  );
}
