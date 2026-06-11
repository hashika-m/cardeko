import { createContext, useContext, useState, useCallback } from 'react';
import { getRecommendations } from '../services/api';
import { useUser } from './UserContext';

const RecommendationContext = createContext(null);

export function RecommendationProvider({ children }) {
  const [recommendations, setRecommendations] = useState([]);
  const [customerType, setCustomerType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { incrementConfidence } = useUser();

  const fetchRecommendations = useCallback(async (profile) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getRecommendations(profile);
      setRecommendations(result.recommendations);
      setCustomerType(result.customerType);
      incrementConfidence('recommendationsViewed');
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [incrementConfidence]);

  const reset = useCallback(() => {
    setRecommendations([]);
    setCustomerType('');
    setError(null);
  }, []);

  return (
    <RecommendationContext.Provider
      value={{
        recommendations,
        customerType,
        loading,
        error,
        fetchRecommendations,
        reset,
      }}
    >
      {children}
    </RecommendationContext.Provider>
  );
}

export function useRecommendations() {
  const ctx = useContext(RecommendationContext);
  if (!ctx) throw new Error('useRecommendations must be used within RecommendationProvider');
  return ctx;
}
