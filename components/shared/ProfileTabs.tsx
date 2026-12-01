"use client";

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import { profileTabs } from "@/constants";

interface ProfileTabsProps {
  accountId: string;
  threadsCount: number;
  userId: string;
  unreadCount: number;
  // Tab bodies are async server components: they are rendered in the page (server)
  // and passed in as elements, a client component cannot render them itself.
  contents: Record<string, React.ReactNode>;
}

const ProfileTabs = ({ accountId, threadsCount, userId, unreadCount, contents }: ProfileTabsProps) => {
  // Function to prevent tab clicks from navigating to posts
  const handleTabClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="mt-9">
      <Tabs defaultValue="threads" className="w-full">
        <TabsList className="tab" onClick={handleTabClick}>
          {profileTabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="tab"
            >
              <Image
                src={tab.icon}
                alt={tab.label}
                width={24}
                height={24}
                className="object-contain"
              />
              <p className="max-sm:hidden">{tab.label}</p>

              {tab.value === "notifications" && accountId === userId && unreadCount > 0 && (
                <p className="ml-1 rounded-sm bg-primary-500 px-2 py-1 !text-tiny-medium text-light-2">
                  {unreadCount}
                </p>
              )}

              {tab.value === "threads" && (
                <p className="ml-1 rounded-sm bg-light-4 px-2 py-1 !text-tiny-medium text-light-2">
                  {threadsCount}
                </p>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.entries(contents).map(([value, content]) => (
          <TabsContent key={value} value={value} className="w-full text-light-1">
            {content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default ProfileTabs;
