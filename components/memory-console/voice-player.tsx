"use client";

import { useState } from "react";
import type { DesignGuest } from "@/components/memory-console/types";

export function VoicePlayer({ guest }: { guest: DesignGuest }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={`voice-player ${playing ? "is-playing" : ""}`}>
      <button className="voice-play" onClick={() => setPlaying((current) => !current)}>
        {playing ? "❚❚" : "▸"}
      </button>
      <div className="voice-body">
        <div className="voice-header">
          <span className="voice-eyebrow">Brief for the team · in voice</span>
          <span className="voice-duration">{guest.voice.duration}</span>
        </div>
        <div className="voice-waveform">
          {Array.from({ length: 56 }).map((_, index) => (
            <span
              key={index}
              className="wave-bar"
              style={{
                animationDelay: `${(index % 14) * 60}ms`,
                height: `${20 + (Math.sin(index * 0.7) + 1) * 22}%`
              }}
            />
          ))}
        </div>
        <div className="voice-script">"{guest.voice.script}"</div>
      </div>
    </div>
  );
}
