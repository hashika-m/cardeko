import { createContext, useContext, useState, useCallback } from 'react';

const UserContext = createContext(null);

const INITIAL_CONFIDENCE = {
  score: 0,
  questionsAnswered: 0,
  recommendationsViewed: false,
  vehiclesCompared: 0,
  carsShortlisted: 0,
  followUpQuestions: 0,
};

export function UserProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [confidence, setConfidence] = useState(INITIAL_CONFIDENCE);
  const [chatComplete, setChatComplete] = useState(false);

  const updateProfile = useCallback((updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const setFullProfile = useCallback((newProfile) => {
    setProfile(newProfile);
    setChatComplete(true);
    setConfidence((prev) => ({
      ...prev,
      questionsAnswered: 12,
      score: Math.min(prev.score + 25, 100),
    }));
  }, []);

  const incrementConfidence = useCallback((action) => {
    setConfidence((prev) => {
      const boosts = {
        recommendationsViewed: { field: 'recommendationsViewed', boost: 20, once: true },
        compared: { field: 'vehiclesCompared', boost: 10, once: false },
        shortlisted: { field: 'carsShortlisted', boost: 8, once: false },
        followUp: { field: 'followUpQuestions', boost: 5, once: false },
      };
      const config = boosts[action];
      if (!config) return prev;

      if (config.once && prev[config.field]) return prev;

      const newScore = Math.min(prev.score + config.boost, 100);
      return {
        ...prev,
        score: newScore,
        [config.field]: config.once ? true : prev[config.field] + 1,
      };
    });
  }, []);

  const getConfidenceMessage = useCallback((recommendations) => {
    const { score } = confidence;
    if (score < 30) return 'Keep answering questions to build your perfect match profile.';
    if (score < 60) return 'Great progress! Review your recommendations to narrow down options.';
    const top = recommendations?.slice(0, 2).map((c) => `${c.maker} ${c.model}`).join(' and ');
    if (score < 85) return `You're getting closer! ${top || 'Your top picks'} are strong contenders.`;
    return `You have narrowed your options effectively. ${top || 'Your shortlisted cars'} best match your needs.`;
  }, [confidence]);

  const reset = useCallback(() => {
    setProfile(null);
    setConfidence(INITIAL_CONFIDENCE);
    setChatComplete(false);
  }, []);

  return (
    <UserContext.Provider
      value={{
        profile,
        confidence,
        chatComplete,
        updateProfile,
        setFullProfile,
        incrementConfidence,
        getConfidenceMessage,
        reset,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
