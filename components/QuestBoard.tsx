
import React, { useState } from 'react';
import { Camera, CheckCircle, Loader2, Upload, ExternalLink } from 'lucide-react';
import { Quest } from '../types';
import { analyzeQuestImage } from '../services/geminiService';

interface QuestBoardProps {
  quests: Quest[];
  onComplete: (questId: string, reward: number) => void;
}

export const QuestBoard: React.FC<QuestBoardProps> = ({ quests, onComplete }) => {
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ id: string; message: string } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, quest: Quest) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVerifyingId(quest.id);
    setFeedback(null);

    // Convert to Base64
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      // Remove data url prefix
      const base64Content = base64String.split(',')[1];
      
      // Verify with Gemini
      const result = await analyzeQuestImage(
        base64Content, 
        file.type, 
        quest.verificationPrompt || quest.title
      );

      if (result.verified) {
        onComplete(quest.id, quest.reward);
        setFeedback({ id: quest.id, message: "Verified! Great job!" });
      } else {
        setFeedback({ id: quest.id, message: result.feedback });
      }
      setVerifyingId(null);
    };
    reader.readAsDataURL(file);
  };

  const handleLinkTask = (quest: Quest) => {
      if (quest.externalLink) {
          window.open(quest.externalLink, '_blank');
          onComplete(quest.id, quest.reward);
      }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-stone-800">Quest Board</h2>
        <p className="text-stone-500">Complete daily tasks to earn coins & XP</p>
      </div>

      <div className="space-y-4">
        {quests.map((quest) => (
          <div 
            key={quest.id} 
            className={`bg-white rounded-2xl p-4 shadow-sm border-2 transition-all ${
              quest.completed ? 'border-emerald-200 bg-emerald-50 opacity-80' : 'border-stone-200'
            }`}
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className={`font-bold text-lg ${quest.completed ? 'text-emerald-800 line-through' : 'text-stone-800'}`}>
                  {quest.title}
                </h3>
                <p className="text-stone-500 text-sm">{quest.description}</p>
              </div>
              <div className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded-full flex items-center">
                +{quest.reward} 🪙
              </div>
            </div>

            {/* Quest Actions */}
            {!quest.completed && (
              <div className="mt-2">
                {quest.type === 'photo' && (
                  <div className="flex flex-col space-y-2">
                    <label className={`
                      flex items-center justify-center w-full py-3 rounded-xl border-2 border-dashed border-stone-300 
                      cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors
                      ${verifyingId === quest.id ? 'opacity-50 pointer-events-none' : ''}
                    `}>
                      {verifyingId === quest.id ? (
                        <div className="flex items-center space-x-2 text-emerald-600">
                          <Loader2 className="animate-spin" size={20} />
                          <span className="font-semibold">Verifying...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-stone-500">
                          <Camera size={20} />
                          <span className="font-semibold">Upload Proof</span>
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, quest)}
                        disabled={verifyingId === quest.id}
                      />
                    </label>
                    {feedback?.id === quest.id && !quest.completed && (
                       <p className="text-sm text-red-500 bg-red-50 p-2 rounded-lg">
                         {feedback.message}
                       </p>
                    )}
                  </div>
                )}

                {quest.type === 'checklist' && (
                  <button 
                    onClick={() => onComplete(quest.id, quest.reward)}
                    className="w-full bg-stone-800 text-white py-3 rounded-xl font-bold hover:bg-stone-700 active:scale-95 transition-transform"
                  >
                    Mark as Done
                  </button>
                )}

                {quest.type === 'link' && (
                   <button 
                   onClick={() => handleLinkTask(quest)}
                   className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 active:scale-95 transition-transform flex items-center justify-center"
                 >
                   <ExternalLink size={18} className="mr-2"/>
                   Go to Register
                 </button>
                )}
              </div>
            )}
            
            {quest.completed && (
              <div className="mt-2 flex items-center text-emerald-600 text-sm font-bold">
                <CheckCircle size={16} className="mr-1" />
                Completed
                {feedback?.id === quest.id && (
                    <span className="ml-2 text-emerald-500 font-normal">- {feedback.message}</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
