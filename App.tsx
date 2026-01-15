
import React, { useState, useCallback, useRef, useEffect } from 'react';
import AikoAvatar from './components/AikoAvatar';
import ChatInterface from './components/ChatInterface';
import { getAikoResponse, getAikoVoice } from './services/geminiService';
import { decodeBase64, decodeAudioData } from './services/audioService';
import { ChatMessage, Emotion, Action } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>('neutral');
  const [currentAction, setCurrentAction] = useState<Action>('idle');
  const [isTalking, setIsTalking] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'hi-IN, en-US'; // Support both Hindi and English

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error("Recognition error", event);
        setIsListening(false);
      };
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const handleStartVoice = () => {
    initAudioContext();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Speech recognition already started", e);
      }
    } else {
      alert("Speech recognition is not supported in this browser.");
    }
  };

  const playVoice = async (base64Audio: string) => {
    if (!base64Audio || !audioContextRef.current) return;
    
    try {
      const bytes = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(bytes, audioContextRef.current);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      setIsTalking(true);
      setCurrentAction('talk');
      
      source.start();
      source.onended = () => {
        setIsTalking(false);
        setCurrentAction('idle');
      };
    } catch (err) {
      console.error("Audio Playback Error:", err);
      setIsTalking(false);
      setCurrentAction('idle');
    }
  };

  const handleSendMessage = async (content: string) => {
    initAudioContext();
    
    // Add user message to history
    const userMsg: ChatMessage = { role: 'user', content };
    const historyForApi = messages.map(m => ({ role: m.role, content: m.content }));
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Get AI Text Response
      const response = await getAikoResponse(content, historyForApi);
      
      const assistantMsg: ChatMessage = { 
        role: 'assistant', 
        content: response.text, 
        emotion: response.emotion 
      };
      
      setMessages(prev => [...prev, assistantMsg]);
      setCurrentEmotion(response.emotion);
      setCurrentAction(response.action);

      // Get and Play Voice
      const base64Voice = await getAikoVoice(response.text, response.emotion);
      if (base64Voice) {
        await playVoice(base64Voice);
      } else {
        // Fallback if voice fails
        setIsTalking(false);
        setCurrentAction('idle');
      }
    } catch (error) {
      console.error("Response Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row p-4 gap-6 bg-gradient-to-br from-pink-50 to-blue-50 overflow-hidden">
      {/* Left Section: Avatar */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 mb-2">
            Meet Aiko
          </h1>
          <p className="text-gray-500 font-medium">Your friendly anime virtual assistant</p>
        </div>
        
        <AikoAvatar 
          emotion={currentEmotion} 
          action={currentAction} 
          isTalking={isTalking}
          isListening={isListening}
        />
        
        <div className="mt-12 flex gap-3 flex-wrap justify-center">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm border transition-all duration-300 ${isTalking ? 'bg-pink-500 text-white border-pink-500 scale-110' : 'bg-white text-gray-500 border-gray-100'}`}>Smart</span>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm border transition-all duration-300 ${isListening ? 'bg-blue-500 text-white border-blue-500 scale-110' : 'bg-white text-gray-500 border-gray-100'}`}>Polite</span>
          <span className="px-3 py-1 bg-white rounded-full text-xs font-semibold text-gray-500 shadow-sm border border-gray-100">Playful</span>
        </div>

        {isListening && (
          <div className="mt-6 px-6 py-2 bg-white/80 backdrop-blur rounded-full text-pink-600 font-bold animate-pulse shadow-lg border border-pink-200">
            Aiko is listening...
          </div>
        )}
      </div>

      {/* Right Section: Chat Interface */}
      <div className="w-full md:w-[450px] lg:w-[500px] h-full flex flex-col">
        <ChatInterface 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          onStartVoice={handleStartVoice}
          isListening={isListening}
          isLoading={isLoading}
        />
      </div>

      {/* Floating Info */}
      <div className="absolute bottom-6 left-6 hidden lg:block text-xs text-gray-400 font-medium">
        Powered by Gemini 3 Flash & 2.5 TTS
      </div>
    </div>
  );
};

export default App;
