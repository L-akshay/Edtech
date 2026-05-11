"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";

const JitsiMeeting = dynamic(
  () => import("@jitsi/react-sdk").then((mod) => mod.JitsiMeeting),
  { ssr: false }
);

interface JitsiClassroomProps {
  roomName: string;
  userName: string;
  userEmail: string;
}

export default function JitsiClassroom({
  roomName,
  userName,
  userEmail,
}: JitsiClassroomProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const apiRef = useRef<unknown>(null);

  return (
    <div className="relative h-full min-h-[calc(100svh-4rem)] w-full overflow-hidden bg-black md:min-h-[calc(100dvh-72px)]">
      {!isLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0F3E30] text-[#D9B368]">
          <div className="flex flex-col items-center gap-4">
            <div className="h-8 w-8 rounded-full border-4 border-[#D9B368] border-t-transparent animate-spin" />
            <p className="text-sm font-semibold uppercase tracking-wider">
              Preparing Classroom...
            </p>
          </div>
        </div>
      )}
      <JitsiMeeting
        domain="meet.jit.si"
        roomName={roomName}
        configOverwrite={{
          prejoinPageEnabled: false,
          startWithAudioMuted: true,
          startWithVideoMuted: true,
          disableInviteFunctions: true,
          enableWelcomePage: false,
        }}
        interfaceConfigOverwrite={{
          DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
        }}
        userInfo={{
          displayName: userName,
          email: userEmail,
        }}
        onApiReady={(api) => {
          apiRef.current = api;
          setIsLoaded(true);
        }}
        getIFrameRef={(iframeRef) => {
          iframeRef.style.height = "100%";
          iframeRef.style.width = "100%";
        }}
      />
    </div>
  );
}
