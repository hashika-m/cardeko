import { createContext, useContext, useState, useCallback } from 'react';
import { useUser } from './UserContext';

const ShortlistContext = createContext(null);

export function ShortlistProvider({ children }) {
  const [shortlist, setShortlist] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const { incrementConfidence } = useUser();

  const addToShortlist = useCallback((car) => {
    setShortlist((prev) => {
      if (prev.find((c) => c.id === car.id)) return prev;
      incrementConfidence('shortlisted');
      return [...prev, car];
    });
  }, [incrementConfidence]);

  const removeFromShortlist = useCallback((carId) => {
    setShortlist((prev) => prev.filter((c) => c.id !== carId));
    setCompareList((prev) => prev.filter((id) => id !== carId));
  }, []);

  const toggleCompare = useCallback((carId) => {
    setCompareList((prev) => {
      if (prev.includes(carId)) return prev.filter((id) => id !== carId);
      if (prev.length >= 3) return prev;
      incrementConfidence('compared');
      return [...prev, carId];
    });
  }, [incrementConfidence]);

  const clearCompare = useCallback(() => setCompareList([]), []);

  const reset = useCallback(() => {
    setShortlist([]);
    setCompareList([]);
  }, []);

  const isShortlisted = useCallback(
    (carId) => shortlist.some((c) => c.id === carId),
    [shortlist]
  );

  const isInCompare = useCallback(
    (carId) => compareList.includes(carId),
    [compareList]
  );

  return (
    <ShortlistContext.Provider
      value={{
        shortlist,
        compareList,
        addToShortlist,
        removeFromShortlist,
        toggleCompare,
        clearCompare,
        reset,
        isShortlisted,
        isInCompare,
      }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  const ctx = useContext(ShortlistContext);
  if (!ctx) throw new Error('useShortlist must be used within ShortlistProvider');
  return ctx;
}
