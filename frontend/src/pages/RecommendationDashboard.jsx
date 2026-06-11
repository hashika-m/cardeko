import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProfileCard from '../components/ProfileCard';
import RecommendationCard from '../components/RecommendationCard';
import ComparisonTable from '../components/ComparisonTable';
import DreamGarage from '../components/DreamGarage';
import Chat from '../components/Chat';
import { useUser } from '../contexts/UserContext';
import { useRecommendations } from '../contexts/RecommendationContext';
import { useShortlist } from '../contexts/ShortlistContext';
import { compareVehicles, explainRecommendation } from '../services/api';

export default function RecommendationDashboard() {
  const navigate = useNavigate();
  const { profile, confidence, getConfidenceMessage } = useUser();
  const { recommendations, customerType, loading } = useRecommendations();
  const { compareList } = useShortlist();
  const [comparisonData, setComparisonData] = useState(null);
  const [detailCar, setDetailCar] = useState(null);
  const [explainText, setExplainText] = useState(null);
  const [showChat, setShowChat] = useState(false);

  const confidenceMessage = getConfidenceMessage(recommendations);

  const handleCompare = async () => {
    if (compareList.length < 2) return;
    try {
      const data = await compareVehicles(compareList);
      setComparisonData(data);
    } catch {
      /* ignore */
    }
  };

  const handleExplain = async (car) => {
    try {
      const result = await explainRecommendation(car.id, profile);
      setExplainText(result.explanation);
      setDetailCar(car);
    } catch {
      setExplainText(car.recommendationReason);
      setDetailCar(car);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">Complete the buying journey first</p>
          <button onClick={() => navigate('/chat')} className="btn-primary">Start Journey</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="glass border-b border-white/10 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-400 flex items-center justify-center font-bold text-sm">DW</div>
          <div>
            <h1 className="font-semibold text-white">Your Recommendations</h1>
            <p className="text-xs text-slate-400">{recommendations.length} vehicles matched</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowChat(!showChat)}
            className={`btn-secondary text-sm ${showChat ? 'border-blue-500/50 text-blue-300' : ''}`}
          >
            💬 AI Assistant
          </button>
          <button onClick={() => navigate('/')} className="text-sm text-slate-400 hover:text-white">
            Home
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left - Profile */}
          <div className="lg:col-span-4 xl:col-span-3">
            <ProfileCard
              profile={profile}
              customerType={customerType}
              confidence={confidence}
              confidenceMessage={confidenceMessage}
            />
          </div>

          {/* Right - Recommendations */}
          <div className="lg:col-span-8 xl:col-span-9">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-6"
                >
                  <h2 className="text-2xl font-bold text-white mb-1">
                    Top Matches for You
                  </h2>
                  <p className="text-slate-400 text-sm">
                    Ranked by our AI engine across budget, safety, mileage, and your personal priorities
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {recommendations.map((car, i) => (
                    <RecommendationCard
                      key={car.id}
                      car={car}
                      index={i}
                      onExplain={handleExplain}
                      onViewDetails={setDetailCar}
                    />
                  ))}
                </div>

                <DreamGarage onCompare={handleCompare} />
                {comparisonData && (
                  <ComparisonTable data={comparisonData} onClose={() => setComparisonData(null)} />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* AI Assistant Panel */}
      {showChat && (
        <motion.div
          initial={{ x: 400 }}
          animate={{ x: 0 }}
          exit={{ x: 400 }}
          className="fixed right-0 top-0 h-full w-full max-w-md glass-strong border-l border-white/10 z-50 flex flex-col"
        >
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h3 className="font-semibold text-white">AI Assistant</h3>
            <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          <div className="flex-1 overflow-hidden">
            <Chat mode="assistant" recommendations={recommendations} />
          </div>
        </motion.div>
      )}

      {/* Detail Modal */}
      {detailCar && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { setDetailCar(null); setExplainText(null); }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-strong rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={detailCar.image} alt="" className="w-full h-48 object-cover rounded-xl mb-4" />
            <h3 className="text-xl font-bold text-white mb-1">{detailCar.maker} {detailCar.model}</h3>
            <p className="text-slate-400 text-sm mb-4">{detailCar.variant} · {detailCar.formattedPrice || `₹${(detailCar.price / 100000).toFixed(2)} L`}</p>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              {[
                ['Engine', detailCar.engine],
                ['Power', detailCar.power],
                ['Transmission', detailCar.transmission],
                ['Seating', `${detailCar.seatingCapacity} seats`],
                ['Boot Space', detailCar.bootSpace ? `${detailCar.bootSpace}L` : 'N/A'],
                ['Ground Clearance', `${detailCar.groundClearance}mm`],
                ['User Rating', `${detailCar.userRating}/5 (${detailCar.reviewCount} reviews)`],
                ['Match Score', `${detailCar.matchPercentage}%`],
              ].map(([label, value]) => (
                <div key={label} className="glass rounded-lg p-3">
                  <p className="text-slate-400 text-xs">{label}</p>
                  <p className="text-white font-medium">{value}</p>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <p className="text-xs text-slate-400 mb-2">Reviews say</p>
              <div className="flex flex-wrap gap-2">
                {detailCar.reviewSummary?.map((r) => (
                  <span key={r} className="text-xs px-2 py-1 rounded-full bg-white/5 text-slate-300">"{r}"</span>
                ))}
              </div>
            </div>

            {(explainText || detailCar.recommendationReason) && (
              <div className="glass rounded-xl p-4 mb-4">
                <p className="text-xs text-blue-400 font-medium mb-2">Why Recommended</p>
                <p className="text-sm text-slate-300 leading-relaxed">{explainText || detailCar.recommendationReason}</p>
              </div>
            )}

            <button onClick={() => { setDetailCar(null); setExplainText(null); }} className="btn-secondary w-full">
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
