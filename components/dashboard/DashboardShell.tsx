"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { ApiKeysView } from "./ApiKeysView";
import { WebhooksView } from "./WebhooksView";
import { ProfileSecurityView } from "./ProfileSecurityView";

export function DashboardShell() {
  const [currentTab, setCurrentTab] = useState<"keys" | "webhooks" | "profile" | "security">("keys");

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar currentTab={currentTab} onSelectTab={setCurrentTab} />

      <main className="flex-1 overflow-y-auto">
        {currentTab === "keys" && <ApiKeysView />}
        {currentTab === "webhooks" && <WebhooksView />}
        {(currentTab === "profile" || currentTab === "security") && <ProfileSecurityView />}
      </main>
    </div>
  );
}
