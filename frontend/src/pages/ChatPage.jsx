import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Chat from '../components/Chat';
import { useRecommendations } from '../contexts/RecommendationContext';

export default function ChatPage() {
  const navigate = useNavigate();
  const { fetchRecommendations } = useRecommendations();
  const [loading, setLoading] = useState(false);

  const handleComplete = async (profile) => {
    setLoading(true);
    try {
      await fetchRecommendations(profile);
      navigate('/dashboard');
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      <header className="glass border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-400 flex items-center justify-center font-bold text-sm">DW</div>
          <div>
            <h1 className="font-semibold text-white text-sm">AI Sales Assistant</h1>
            <p className="text-xs text-slate-400">Your personal car consultant</p>
          </div>
        </div>
        <button onClick={() => navigate('/')} className="text-sm text-slate-400 hover:text-white">
          ← Back
        </button>
      </header>

      <div className="flex-1 max-w-2xl w-full mx-auto flex flex-col">
        <Chat mode="onboarding" onComplete={handleComplete} />
      </div>

      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
        >
          <div className="glass-strong rounded-2xl p-8 text-center">
            <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white font-medium">Analysing 55+ vehicles for you...</p>
            <p className="text-sm text-slate-400 mt-2">Building your personalised recommendations</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
