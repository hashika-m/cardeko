import { useState } from 'react';
import { motion } from 'framer-motion';
import { useShortlist } from '../contexts/ShortlistContext';

function formatPrice(price) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  return `₹${(price / 100000).toFixed(2)} L`;
}

export default function RecommendationCard({ car, index, onExplain, onViewDetails }) {
  const { addToShortlist, removeFromShortlist, toggleCompare, isShortlisted, isInCompare } = useShortlist();
  const [showWhy, setShowWhy] = useState(false);
  const shortlisted = isShortlisted(car.id);
  const inCompare = isInCompare(car.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="glass-strong rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-300"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={car.image}
          alt={`${car.maker} ${car.model}`}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&h=400&fit=crop'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute top-3 right-3 glass rounded-full px-3 py-1">
          <span className="text-sm font-bold text-blue-400">{car.matchPercentage}% Match</span>
        </div>
        <div className="absolute bottom-3 left-4">
          <h3 className="text-xl font-bold text-white">{car.maker} {car.model}</h3>
          <p className="text-sm text-slate-300">{car.variant}</p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="glass rounded-lg p-3">
            <p className="text-slate-400 text-xs">Price</p>
            <p className="font-semibold text-white">{car.formattedPrice || formatPrice(car.price)}</p>
          </div>
          <div className="glass rounded-lg p-3">
            <p className="text-slate-400 text-xs">Mileage</p>
            <p className="font-semibold text-white">
              {car.fuelType === 'Electric' ? `${car.mileage} km range` : `${car.mileage} km/l`}
            </p>
          </div>
          <div className="glass rounded-lg p-3">
            <p className="text-slate-400 text-xs">Safety</p>
            <p className="font-semibold text-white">{'★'.repeat(car.safetyRating)}{'☆'.repeat(5 - car.safetyRating)}</p>
          </div>
          <div className="glass rounded-lg p-3">
            <p className="text-slate-400 text-xs">Fuel</p>
            <p className="font-semibold text-white">{car.fuelType}</p>
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-400 mb-2">Key Features</p>
          <div className="flex flex-wrap gap-1.5">
            {car.features.slice(0, 4).map((f) => (
              <span key={f} className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="glass rounded-xl p-3">
          <p className="text-xs text-blue-400 font-medium mb-1">Why Recommended</p>
          <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
            {car.recommendationReason}
          </p>
          <button
            onClick={() => setShowWhy(!showWhy)}
            className="text-xs text-blue-400 mt-1 hover:text-blue-300"
          >
            {showWhy ? 'Show less' : 'Read more'}
          </button>
          {showWhy && (
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{car.recommendationReason}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => onViewDetails(car)} className="btn-secondary flex-1 min-w-[100px]">
            View Details
          </button>
          <button onClick={() => onExplain(car)} className="btn-secondary flex-1 min-w-[100px]">
            Why Recommended
          </button>
          <button
            onClick={() => toggleCompare(car.id)}
            className={`btn-secondary flex-1 min-w-[100px] ${inCompare ? 'border-blue-500/50 text-blue-300' : ''}`}
          >
            {inCompare ? '✓ Compare' : 'Compare'}
          </button>
          <button
            onClick={() => shortlisted ? removeFromShortlist(car.id) : addToShortlist(car)}
            className={`btn-secondary flex-1 min-w-[100px] ${shortlisted ? 'border-green-500/50 text-green-300' : ''}`}
          >
            {shortlisted ? '✓ Shortlisted' : 'Add To Shortlist'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
