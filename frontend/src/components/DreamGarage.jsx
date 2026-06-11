import { motion, AnimatePresence } from 'framer-motion';
import { useShortlist } from '../contexts/ShortlistContext';

export default function DreamGarage({ onCompare }) {
  const { shortlist, removeFromShortlist, compareList } = useShortlist();

  if (shortlist.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-2xl p-6 mt-6"
    >
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">My Dream Garage</h3>
          <p className="text-xs text-slate-400">{shortlist.length} vehicle{shortlist.length !== 1 ? 's' : ''} shortlisted</p>
        </div>
        {compareList.length >= 2 && (
          <button onClick={onCompare} className="btn-primary text-sm px-4 py-2">
            Compare Selected ({compareList.length})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {shortlist.map((car) => (
            <motion.div
              key={car.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass rounded-xl overflow-hidden"
            >
              <div className="h-32 overflow-hidden relative">
                <img src={car.image} alt={`${car.maker} ${car.model}`} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 glass rounded-full px-2 py-0.5 text-xs font-bold text-blue-400">
                  {car.matchPercentage}%
                </div>
              </div>
              <div className="p-3">
                <h4 className="font-semibold text-white text-sm">{car.maker} {car.model}</h4>
                <p className="text-xs text-slate-400 mb-2">{car.reviewSummary?.[0]}</p>
                <button
                  onClick={() => removeFromShortlist(car.id)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
