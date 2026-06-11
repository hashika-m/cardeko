import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { askFollowUp, explainWhyNot } from '../services/api';
import { useUser } from '../contexts/UserContext';

const SALES_QUESTIONS = [
  {
    id: 'budget',
    message: "Welcome to DriveWise! I'm your personal car consultant. Let's find the perfect vehicle for you. First things first — what's your budget? (in lakhs, e.g. 15 for ₹15 lakh)",
    type: 'number',
    parse: (v) => ({ budget: Number(v) * 100000 }),
    validate: (v) => Number(v) >= 3 && Number(v) <= 100,
    hint: 'Enter a number between 3 and 100 (lakhs)',
  },
  {
    id: 'familySize',
    message: 'Great choice! How many people will regularly travel in the car, including yourself?',
    type: 'options',
    options: ['2', '3-4', '5', '6-7', '8+'],
    parse: (v) => ({ familySize: { '2': 2, '3-4': 4, '5': 5, '6-7': 7, '8+': 8 }[v] }),
  },
  {
    id: 'dailyDrivingDistance',
    message: 'How many kilometres do you drive on a typical day?',
    type: 'options',
    options: ['Under 20 km', '20-40 km', '40-60 km', '60+ km'],
    parse: (v) => ({
      dailyDrivingDistance: { 'Under 20 km': 15, '20-40 km': 30, '40-60 km': 50, '60+ km': 80 }[v],
    }),
  },
  {
    id: 'fuelType',
    message: 'Do you have a fuel preference? This helps me narrow down running costs for you.',
    type: 'options',
    options: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'No preference'],
    parse: (v) => ({ fuelType: v === 'No preference' ? 'any' : v.toLowerCase() }),
  },
  {
    id: 'usage',
    message: 'Tell me about your driving pattern — where do you spend most of your time behind the wheel?',
    type: 'options',
    options: ['Mostly city', 'Mostly highway', 'Mix of both', 'Off-road adventures'],
    parse: (v) => ({
      usage: {
        'Mostly city': 'city',
        'Mostly highway': 'highway',
        'Mix of both': 'mixed',
        'Off-road adventures': 'offroad',
      }[v],
    }),
  },
  {
    id: 'safety',
    message: 'How important is safety to you and your family? I always recommend prioritising this.',
    type: 'options',
    options: ['Top priority', 'Important', 'Nice to have'],
    parse: (v) => ({
      _safety: v,
      priorities: v === 'Top priority' || v === 'Important' ? ['safety'] : [],
    }),
  },
  {
    id: 'mileage',
    message: 'Fuel efficiency — how much does mileage matter to your monthly budget?',
    type: 'options',
    options: ['Very important', 'Somewhat important', 'Not a concern'],
    parse: (v, profile) => ({
      priorities: [
        ...(profile.priorities || []),
        ...(v === 'Very important' || v === 'Somewhat important' ? ['mileage'] : []),
      ],
    }),
  },
  {
    id: 'performance',
    message: 'What kind of driving experience are you looking for?',
    type: 'options',
    options: ['Sporty & powerful', 'Balanced', 'Economy focused'],
    parse: (v) => ({
      performancePreference: {
        'Sporty & powerful': 'sporty',
        'Balanced': 'balanced',
        'Economy focused': 'economy',
      }[v],
    }),
  },
  {
    id: 'features',
    message: 'Any must-have features? Pick all that apply, or say "None".',
    type: 'multi',
    options: ['Sunroof', 'ADAS', '360 Camera', 'Ventilated Seats', 'Wireless Charger', 'None'],
    parse: (v) => ({
      featureRequirements: Array.isArray(v) ? v.filter((f) => f !== 'None') : [],
    }),
  },
  {
    id: 'brands',
    message: 'Do you have any brand preferences? Select your favourites or choose "Open to all".',
    type: 'multi',
    options: ['Hyundai', 'Tata', 'Maruti Suzuki', 'Honda', 'Toyota', 'Mahindra', 'Kia', 'Open to all'],
    parse: (v) => ({
      brandPreferences: Array.isArray(v) && !v.includes('Open to all') ? v : [],
    }),
  },
  {
    id: 'bootSpace',
    message: 'How much boot space do you need? Think luggage, strollers, or road trip gear.',
    type: 'options',
    options: ['Compact (250L+)', 'Medium (350L+)', 'Large (450L+)', 'Not important'],
    parse: (v) => ({
      bootSpaceRequirement: {
        'Compact (250L+)': 250,
        'Medium (350L+)': 350,
        'Large (450L+)': 450,
        'Not important': null,
      }[v],
    }),
  },
  {
    id: 'groundClearance',
    message: 'Last question — do you need good ground clearance for bad roads or speed bumps?',
    type: 'options',
    options: ['Yes, 190mm+', 'Moderate, 170mm+', 'Not important'],
    parse: (v) => ({
      groundClearanceRequirement: {
        'Yes, 190mm+': 190,
        'Moderate, 170mm+': 170,
        'Not important': null,
      }[v],
    }),
  },
];

function deriveCustomerType(profile) {
  const { usage, familySize, budget, priorities } = profile;
  if (usage === 'highway' && familySize >= 5) return 'Family Road Tripper';
  if (usage === 'city' && familySize >= 4) return 'Urban Family Buyer';
  if (usage === 'offroad') return 'Adventure Explorer';
  if (priorities?.includes('performance')) return 'Performance Enthusiast';
  if (budget && budget < 800000) return 'Budget-Conscious Buyer';
  if (budget && budget > 2000000) return 'Premium Buyer';
  return 'Balanced City Driver';
}

function ChatBubble({ message, isBot, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, x: isBot ? -10 : 10 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-3`}
    >
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mr-2 flex-shrink-0 text-sm">
        🗨️
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isBot
            ? 'glass text-slate-200 rounded-tl-sm'
            : 'bg-blue-600/30 border border-blue-500/30 text-white rounded-tr-sm'
        }`}
      >
        {message}
      </div>
    </motion.div>
  );
}

export default function Chat({ mode = 'onboarding', recommendations = [], onComplete }) {
  const { profile, setFullProfile, incrementConfidence } = useUser();
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [input, setInput] = useState('');
  const [selectedMulti, setSelectedMulti] = useState([]);
  const [localProfile, setLocalProfile] = useState({});
  const [loading, setLoading] = useState(false);
  const [followUpMode, setFollowUpMode] = useState(mode === 'assistant');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (mode === 'onboarding' && messages.length === 0) {
      setTimeout(() => {
        setMessages([{ text: SALES_QUESTIONS[0].message, isBot: true }]);
      }, 500);
    }
    if (mode === 'assistant' && messages.length === 0) {
      setMessages([
        {
          text: "I'm here to help! Ask me anything — why a car was recommended, compare models, or ask why something wasn't ranked higher.",
          isBot: true,
        },
      ]);
      setFollowUpMode(true);
    }
  }, [mode, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const addMessage = (text, isBot) => {
    setMessages((prev) => [...prev, { text, isBot }]);
  };

  const processAnswer = (answer) => {
    const question = SALES_QUESTIONS[currentStep];
    addMessage(typeof answer === 'string' ? answer : answer.join(', '), false);

    const parsed = question.parse(answer, localProfile);
    const updated = { ...localProfile, ...parsed };
    setLocalProfile(updated);

    const nextStep = currentStep + 1;
    if (nextStep < SALES_QUESTIONS.length) {
      setTimeout(() => {
        addMessage(SALES_QUESTIONS[nextStep].message, true);
        setCurrentStep(nextStep);
      }, 600);
    } else {
      const finalProfile = {
        ...updated,
        customerType: deriveCustomerType(updated),
        priorities: [...new Set(updated.priorities || [])],
      };
      setTimeout(() => {
        addMessage(
          `Perfect! I've built your profile as a "${finalProfile.customerType}". Let me find your ideal matches...`,
          true
        );
        setFullProfile(finalProfile);
        onComplete?.(finalProfile);
      }, 600);
    }
  };

  const handleOptionClick = (option) => {
    const question = SALES_QUESTIONS[currentStep];
    if (question.type === 'multi') {
      setSelectedMulti((prev) =>
        prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]
      );
      return;
    }
    processAnswer(option);
  };

  const handleMultiSubmit = () => {
    if (selectedMulti.length === 0) return;
    processAnswer(selectedMulti);
    setSelectedMulti([]);
  };

  const handleNumberSubmit = () => {
    const question = SALES_QUESTIONS[currentStep];
    if (!question.validate(Number(input))) {
      addMessage(question.hint, true);
      return;
    }
    processAnswer(input);
    setInput('');
  };

  const handleFollowUp = async () => {
    if (!input.trim() || loading) return;
    const question = input.trim();
    addMessage(question, false);
    setInput('');
    setLoading(true);
    incrementConfidence('followUp');

    try {
      const q = question.toLowerCase();
      if (q.includes("wasn't") || q.includes('wasnt') || q.includes('why not') || q.includes("wasn't") || q.includes('ranked lower') || q.includes('ranked higher')) {
        const carMatch = question.match(/(?:why wasn't|why wasnt|why not)\s+(.+?)(?:\s+ranked|\?|$)/i);
        const carName = carMatch ? carMatch[1].trim() : question.replace(/why (wasn't|wasnt|not)/i, '').replace(/ranked.*/i, '').trim();
        const result = await explainWhyNot(carName, profile);
        addMessage(result.explanation, true);
      } else {
        const result = await askFollowUp(question, profile, recommendations);
        if (result.type === 'comparison' && result.summary) {
          addMessage(result.summary, true);
        } else {
          addMessage(result.answer, true);
        }
      }
    } catch {
      addMessage('Sorry, I had trouble processing that. Try asking about a specific car model.', true);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = SALES_QUESTIONS[currentStep];
  const isComplete = mode === 'onboarding' && currentStep >= SALES_QUESTIONS.length;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <ChatBubble key={i} message={msg.text} isBot={msg.isBot} />
          ))}
        </AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 ml-10">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full bg-blue-400"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                />
              ))}
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {!isComplete && !followUpMode && currentQuestion && (
        <div className="p-4 border-t border-white/10">
          {currentQuestion.type === 'options' && (
            <div className="flex flex-wrap gap-2">
              {currentQuestion.options.map((opt) => (
                <button key={opt} onClick={() => handleOptionClick(opt)} className="btn-secondary">
                  {opt}
                </button>
              ))}
            </div>
          )}
          {currentQuestion.type === 'multi' && (
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleOptionClick(opt)}
                    className={`btn-secondary ${selectedMulti.includes(opt) ? 'border-blue-500/50 text-blue-300' : ''}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                onClick={handleMultiSubmit}
                disabled={selectedMulti.length === 0}
                className="btn-primary text-sm px-6 py-2 disabled:opacity-40"
              >
                Continue
              </button>
            </div>
          )}
          {currentQuestion.type === 'number' && (
            <div className="flex gap-2">
              <input
                type="number"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNumberSubmit()}
                placeholder="e.g. 15"
                className="flex-1 glass rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-blue-500/50 border border-white/10"
              />
              <button onClick={handleNumberSubmit} className="btn-primary text-sm px-6 py-2">
                Send
              </button>
            </div>
          )}
        </div>
      )}

      {(followUpMode || isComplete) && (
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFollowUp()}
              placeholder={'Try: "Compare Nexon and Venue" or "Why was Honda City ranked lower?"'}
              className="flex-1 glass rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 outline-none border border-white/10 focus:border-blue-500/50"
            />
            <button onClick={handleFollowUp} disabled={loading} className="btn-primary text-sm px-5 py-2">
              Ask
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
