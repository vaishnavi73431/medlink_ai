
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Volume2, Loader2, Mic, Square } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendChatMessage, generateSpeech, playAudioBuffer, transcribeAudio } from '../services/geminiService';

export const ChatGuide: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Hello! I'm your personal health guide. How are you feeling today? I can help you find a quest or just chat about wellness.",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading || isProcessingAudio) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    // Get AI Response
    const responseText = await sendChatMessage(messages.concat(userMsg), userMsg.text);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const handleSpeak = async (text: string) => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    const audioBuffer = await generateSpeech(text);
    if (audioBuffer) {
      await playAudioBuffer(audioBuffer);
    }
    setIsSpeaking(false);
  };

  // Audio Recording Logic
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsRecording(false);
        setIsProcessingAudio(true);
        
        // Convert Blob to Base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64String = reader.result as string;
          const base64Content = base64String.split(',')[1];
          
          // Transcribe
          const text = await transcribeAudio(base64Content);
          if (text) {
            setInputValue((prev) => prev + (prev ? ' ' : '') + text);
          }
          setIsProcessingAudio(false);
          
          // Stop all tracks to release microphone
          stream.getTracks().forEach(track => track.stop());
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-white rounded-br-none'
                  : 'bg-stone-100 text-stone-800 rounded-bl-none'
              }`}
            >
              <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                <span>{msg.role === 'user' ? 'You' : 'Guide'}</span>
              </div>
              <p className="leading-relaxed text-sm">{msg.text}</p>
              
              {msg.role === 'model' && (
                <button 
                  onClick={() => handleSpeak(msg.text)}
                  disabled={isSpeaking}
                  className="mt-2 p-1 bg-stone-200 rounded-full hover:bg-stone-300 transition-colors text-stone-600 disabled:opacity-50"
                  aria-label="Read aloud"
                >
                  {isSpeaking ? <Loader2 size={14} className="animate-spin"/> : <Volume2 size={14} />}
                </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="bg-stone-100 p-4 rounded-2xl rounded-bl-none flex items-center space-x-2">
                    <Loader2 size={16} className="animate-spin text-stone-400" />
                    <span className="text-stone-400 text-xs">Thinking...</span>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-stone-100 p-4 pb-24">
        <div className={`flex items-center space-x-2 bg-stone-50 rounded-full px-4 py-2 border transition-all ${isRecording ? 'border-red-500 ring-1 ring-red-500 bg-red-50' : 'border-stone-200 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500'}`}>
          
          {isRecording ? (
             <div className="flex-1 flex items-center text-red-500 space-x-2 animate-pulse">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-sm font-bold">Recording...</span>
             </div>
          ) : (
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isProcessingAudio ? "Processing audio..." : "Ask for advice or report mood..."}
              className="flex-1 bg-transparent outline-none text-stone-800 placeholder-stone-400 disabled:opacity-50"
              disabled={isProcessingAudio}
            />
          )}

          {/* Mic Button */}
          {inputValue.length === 0 && !isRecording && !isProcessingAudio && (
             <button
                onClick={startRecording}
                className="p-2 rounded-full text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
             >
                <Mic size={20} />
             </button>
          )}

          {isRecording && (
              <button
                onClick={stopRecording}
                className="p-2 rounded-full text-red-500 hover:bg-red-100 transition-colors"
             >
                <Square size={20} fill="currentColor" />
             </button>
          )}

          {/* Send Button */}
          {!isRecording && (
            <button
              onClick={handleSend}
              disabled={isLoading || isProcessingAudio || (!inputValue.trim() && !isProcessingAudio)}
              className={`p-2 rounded-full transition-colors ${
                (inputValue.trim() || isProcessingAudio) ? 'bg-emerald-500 text-white' : 'bg-stone-200 text-stone-400'
              }`}
            >
              {isProcessingAudio ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
