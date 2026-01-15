
import React from 'react';
import { Emotion, Action } from '../types';

interface AikoAvatarProps {
  emotion: Emotion;
  action: Action;
  isTalking: boolean;
  isListening: boolean;
}

const AikoAvatar: React.FC<AikoAvatarProps> = ({ emotion, action, isTalking, isListening }) => {
  // Map emotions to colors and specific facial markers
  const emotionConfig = {
    neutral: { bgColor: 'bg-pink-100', eyePath: 'M30 40 Q40 40 50 40', mouthPath: 'M35 65 Q50 65 65 65' },
    happy: { bgColor: 'bg-yellow-100', eyePath: 'M30 40 Q40 30 50 40', mouthPath: 'M35 65 Q50 75 65 65' },
    thinking: { bgColor: 'bg-blue-100', eyePath: 'M30 35 Q40 35 50 45', mouthPath: 'M40 70 L60 70' },
    serious: { bgColor: 'bg-purple-100', eyePath: 'M30 45 Q40 45 50 45', mouthPath: 'M40 65 L60 65' },
    excited: { bgColor: 'bg-orange-100', eyePath: 'M30 35 Q40 25 50 35', mouthPath: 'M35 60 Q50 85 65 60' },
  };

  const config = emotionConfig[emotion] || emotionConfig.neutral;

  // Combine floating with talking motion
  const getContainerClass = () => {
    let classes = `relative w-64 h-64 md:w-80 md:h-80 rounded-full flex items-center justify-center transition-all duration-500 ${config.bgColor} shadow-2xl border-4 border-white`;
    
    if (isTalking) {
      classes += " animate-[talking_0.5s_ease-in-out_infinite]";
    } else if (isListening) {
      classes += " ring-8 ring-pink-200 animate-pulse";
    } else {
      classes += " anime-float";
    }
    return classes;
  };

  return (
    <>
      <style>
        {`
          @keyframes talking {
            0%, 100% { transform: scale(1) translateY(0) rotate(0deg); }
            50% { transform: scale(1.02) translateY(-5px) rotate(1deg); }
          }
        `}
      </style>
      <div className={getContainerClass()}>
        {/* Anime Character Placeholder Illustration via SVG */}
        <svg viewBox="0 0 100 100" className="w-full h-full p-4">
          {/* Hair Back */}
          <path d="M20 50 Q20 10 50 10 Q80 10 80 50" fill="#4a5568" />
          
          {/* Face */}
          <path 
            d="M30 40 Q30 80 50 85 Q70 80 70 40 Q70 20 50 20 Q30 20 30 40" 
            fill="#ffe4e1" 
            className={isListening ? "transition-transform duration-300 translate-y-1" : ""}
          />
          
          {/* Eyes */}
          <g stroke="#2d3748" strokeWidth="2" fill="none" strokeLinecap="round">
            {/* Left Eye */}
            <path d={isListening ? 'M30 38 Q40 38 50 38' : config.eyePath} transform="translate(-10, 0)" />
            {/* Right Eye */}
            <path d={isListening ? 'M30 38 Q40 38 50 38' : config.eyePath} transform="translate(10, 0)" />
          </g>

          {/* Mouth - Animates when talking */}
          <path 
            d={isTalking ? 'M40 70 Q50 85 60 70' : (isListening ? 'M45 70 Q50 72 55 70' : config.mouthPath)} 
            stroke="#e53e3e" 
            strokeWidth="2.5" 
            fill="none" 
            strokeLinecap="round"
            className={isTalking ? "animate-pulse" : ""}
          />

          {/* Hair Front / Bangs */}
          <path d="M30 20 Q40 35 50 20 Q60 35 70 20" fill="#4a5568" stroke="#2d3748" strokeWidth="1" />
          
          {/* Blush - visible when happy/excited */}
          {(emotion === 'happy' || emotion === 'excited') && (
            <g opacity="0.4">
              <circle cx="35" cy="55" r="3" fill="#fbb6ce" />
              <circle cx="65" cy="55" r="3" fill="#fbb6ce" />
            </g>
          )}

          {/* Music/Voice ripples when listening */}
          {isListening && (
            <g className="animate-pulse">
              <line x1="10" y1="50" x2="10" y2="70" stroke="#f472b6" strokeWidth="2" strokeLinecap="round" />
              <line x1="90" y1="50" x2="90" y2="70" stroke="#f472b6" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
        </svg>
        
        {/* Speech Bubble Icon */}
        {isTalking && (
          <div className="absolute -top-4 -right-4 bg-white p-2 rounded-xl shadow-lg animate-bounce">
            <svg className="w-6 h-6 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
              <path d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7z" />
            </svg>
          </div>
        )}
      </div>
    </>
  );
};

export default AikoAvatar;
