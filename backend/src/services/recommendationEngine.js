const cars = require('../data/cars.json');
const {
  calculateTotalScore,
  deriveCustomerType,
  formatPrice,
} = require('../utils/scoringUtils');

function rankCars(profile, limit = 12) {
  const customerType = profile.customerType || deriveCustomerType(profile);
  const enrichedProfile = { ...profile, customerType };

  const ranked = cars
    .map((car) => {
      const { totalScore, breakdown } = calculateTotalScore(car, enrichedProfile);
      return {
        ...car,
        matchPercentage: totalScore,
        scoreBreakdown: breakdown,
        recommendationReason: buildRecommendationReason(car, enrichedProfile, breakdown),
        formattedPrice: formatPrice(car.price),
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  return {
    customerType,
    profile: enrichedProfile,
    recommendations: ranked.slice(0, limit),
    totalCarsEvaluated: cars.length,
  };
}

function buildRecommendationReason(car, profile, breakdown) {
  const reasons = [];

  if (breakdown.budget >= 0.8) {
    reasons.push(`fits comfortably within your ₹${(profile.budget / 100000).toFixed(1)}L budget`);
  } else if (breakdown.budget >= 0.5) {
    reasons.push('is close to your budget range');
  }

  if (breakdown.fuel >= 0.9) {
    reasons.push(`matches your ${profile.fuelType} fuel preference`);
  }

  if (breakdown.family >= 0.85) {
    reasons.push(`seats your family of ${profile.familySize} comfortably`);
  }

  if (profile.priorities?.includes('safety') && breakdown.safety >= 0.7) {
    reasons.push(`offers a strong ${car.safetyRating}-star safety rating`);
  }

  if (profile.priorities?.includes('mileage') && breakdown.mileage >= 0.7) {
    reasons.push(`delivers excellent ${car.mileage} km/l mileage`);
  }

  if (profile.priorities?.includes('maintenance') && breakdown.maintenance >= 0.7) {
    reasons.push('has low maintenance costs');
  }

  if (profile.usage === 'city' && breakdown.usage >= 0.8) {
    reasons.push('performs exceptionally well for city driving');
  }

  if (profile.usage === 'highway' && breakdown.usage >= 0.8) {
    reasons.push('is well-suited for highway and long-distance travel');
  }

  if (profile.brandPreferences?.some((b) => b.toLowerCase() === car.maker.toLowerCase())) {
    reasons.push(`aligns with your preference for ${car.maker}`);
  }

  if (reasons.length === 0) {
    reasons.push('offers a balanced match across your key requirements');
  }

  return `This ${car.maker} ${car.model} was recommended because it ${reasons.slice(0, 4).join(', ')}.`;
}

function explainRecommendation(carId, profile) {
  const car = cars.find((c) => c.id === Number(carId));
  if (!car) return null;

  const { totalScore, breakdown } = calculateTotalScore(car, profile);
  const strengths = [];
  const weaknesses = [];

  Object.entries(breakdown).forEach(([key, value]) => {
    if (value >= 0.75) strengths.push(key);
    if (value < 0.5) weaknesses.push(key);
  });

  return {
    car: { ...car, matchPercentage: totalScore, formattedPrice: formatPrice(car.price) },
    explanation: buildRecommendationReason(car, profile, breakdown),
    strengths,
    weaknesses,
    scoreBreakdown: breakdown,
  };
}

function compareVehicles(carIds) {
  const selected = cars.filter((c) => carIds.includes(c.id));
  if (selected.length < 2) return null;

  const categories = ['price', 'mileage', 'safety', 'features', 'maintenance', 'resaleValue', 'performance'];

  const comparison = categories.map((category) => {
    const row = { category };
    selected.forEach((car) => {
      const key = `${car.maker}_${car.model}`;
      switch (category) {
        case 'price':
          row[key] = { value: car.price, display: formatPrice(car.price), winner: false };
          break;
        case 'mileage':
          row[key] = { value: car.mileage, display: `${car.mileage} km/l`, winner: false };
          break;
        case 'safety':
          row[key] = { value: car.safetyRating, display: `${car.safetyRating}/5`, winner: false };
          break;
        case 'features':
          row[key] = { value: car.features.length, display: car.features.join(', '), winner: false };
          break;
        case 'maintenance':
          row[key] = { value: car.maintenanceScore, display: `${car.maintenanceScore}/10`, winner: false };
          break;
        case 'resaleValue':
          row[key] = { value: car.resaleValue, display: `${car.resaleValue}/10`, winner: false };
          break;
        case 'performance':
          row[key] = { value: car.performanceScore, display: `${car.performanceScore}/10`, winner: false };
          break;
        default:
          break;
      }
    });

    const keys = selected.map((c) => `${c.maker}_${c.model}`);
    const values = keys.map((k) => row[k]?.value ?? 0);
    const best =
      category === 'price' ? Math.min(...values) : Math.max(...values);
    keys.forEach((k) => {
      if (row[k]) row[k].winner = row[k].value === best;
    });

    return row;
  });

  const summary = generateComparisonSummary(selected);

  return {
    vehicles: selected.map((c) => ({
      ...c,
      formattedPrice: formatPrice(c.price),
    })),
    comparison,
    summary,
  };
}

function generateComparisonSummary(vehicles) {
  const cheapest = [...vehicles].sort((a, b) => a.price - b.price)[0];
  const bestMileage = [...vehicles].sort((a, b) => b.mileage - a.mileage)[0];
  const safest = [...vehicles].sort((a, b) => b.safetyRating - a.safetyRating)[0];

  return `${cheapest.maker} ${cheapest.model} is the most affordable. ${bestMileage.maker} ${bestMileage.model} offers the best mileage at ${bestMileage.mileage} km/l. ${safest.maker} ${safest.model} leads in safety with ${safest.safetyRating}/5 rating.`;
}

function explainWhyNot(carName, profile) {
  const searchName = carName.toLowerCase();
  const car = cars.find(
    (c) =>
      `${c.maker} ${c.model}`.toLowerCase().includes(searchName) ||
      c.model.toLowerCase().includes(searchName)
  );

  if (!car) return { error: `Could not find vehicle matching "${carName}"` };

  const ranked = rankCars(profile, cars.length);
  const position = ranked.recommendations.findIndex((c) => c.id === car.id) + 1;
  const { breakdown } = calculateTotalScore(car, profile);

  const reasons = [];

  if (breakdown.budget < 0.6) {
    reasons.push(
      `it exceeds or sits at the edge of your ₹${(profile.budget / 100000).toFixed(1)}L budget (priced at ${formatPrice(car.price)})`
    );
  }

  if (breakdown.fuel < 0.5) {
    reasons.push(`you preferred ${profile.fuelType} but this is a ${car.fuelType} vehicle`);
  }

  if (breakdown.family < 0.6) {
    reasons.push(
      `it may not fully suit your family of ${profile.familySize} (seats ${car.seatingCapacity}, boot ${car.bootSpace}L)`
    );
  }

  if (profile.priorities?.includes('safety') && breakdown.safety < 0.7) {
    reasons.push(`its ${car.safetyRating}-star safety rating is lower than your safety priority`);
  }

  if (profile.priorities?.includes('mileage') && breakdown.mileage < 0.65) {
    reasons.push(`its ${car.mileage} km/l mileage doesn't align with your mileage priority`);
  }

  if (profile.usage === 'city' && breakdown.usage < 0.65) {
    reasons.push('other vehicles perform better for city driving based on your usage pattern');
  }

  if (profile.usage === 'highway' && breakdown.usage < 0.65) {
    reasons.push('it is less suited for highway and long-distance travel compared to higher-ranked options');
  }

  if (profile.groundClearanceRequirement && car.groundClearance < profile.groundClearanceRequirement) {
    reasons.push(
      `its ${car.groundClearance}mm ground clearance is below your ${profile.groundClearanceRequirement}mm requirement`
    );
  }

  if (
    profile.brandPreferences?.length &&
    !profile.brandPreferences.some((b) => b.toLowerCase() === car.maker.toLowerCase())
  ) {
    reasons.push(`you expressed preference for ${profile.brandPreferences.join(', ')}, and ${car.maker} wasn't among them`);
  }

  if (reasons.length === 0) {
    reasons.push('other vehicles scored marginally higher across your combined preferences');
  }

  const topCar = ranked.recommendations[0];

  return {
    car: { ...car, formattedPrice: formatPrice(car.price) },
    rank: position || 'Not in top results',
    matchPercentage: calculateTotalScore(car, profile).totalScore,
    explanation: `${car.maker} ${car.model} ranked lower because ${reasons.join(', ')}. ${topCar.maker} ${topCar.model} currently leads with a ${topCar.matchPercentage}% match.`,
    reasons,
    scoreBreakdown: breakdown,
  };
}

function answerFollowUp(question, profile, recommendations) {
  const q = question.toLowerCase();

  if (q.includes('compare') || q.includes(' vs ') || q.includes(' versus ')) {
    const mentioned = cars.filter(
      (c) =>
        q.includes(c.model.toLowerCase()) || q.includes(c.maker.toLowerCase())
    );
    if (mentioned.length >= 2) {
      const result = compareVehicles(mentioned.slice(0, 3).map((c) => c.id));
      return { type: 'comparison', ...result };
    }
  }

  if (q.includes('safer') || q.includes('safety')) {
    const sorted = [...(recommendations || [])].sort(
      (a, b) => b.safetyRating - a.safetyRating
    );
    const best = sorted[0];
    return {
      type: 'answer',
      answer: best
        ? `${best.maker} ${best.model} is the safest option in your recommendations with a ${best.safetyRating}/5 safety rating.`
        : 'Complete your profile first to get safety comparisons.',
    };
  }

  if (q.includes('maintenance') || q.includes('maintain')) {
    const sorted = [...(recommendations || [])].sort(
      (a, b) => b.maintenanceScore - a.maintenanceScore
    );
    const best = sorted[0];
    return {
      type: 'answer',
      answer: best
        ? `${best.maker} ${best.model} has the lowest maintenance score among your matches (${best.maintenanceScore}/10).`
        : 'Complete your profile first to compare maintenance costs.',
    };
  }

  if (q.includes('city')) {
    const sorted = [...(recommendations || [])].sort(
      (a, b) => b.cityDrivingScore - a.cityDrivingScore
    );
    const best = sorted[0];
    return {
      type: 'answer',
      answer: best
        ? `${best.maker} ${best.model} is best for city driving with a city score of ${best.cityDrivingScore}/10.`
        : 'Complete your profile first for city driving recommendations.',
    };
  }

  if (q.includes('why') && (q.includes('recommend') || q.includes('recommended'))) {
    const modelMatch = cars.find((c) => q.includes(c.model.toLowerCase()));
    if (modelMatch) {
      const explained = explainRecommendation(modelMatch.id, profile);
      return { type: 'answer', answer: explained.explanation };
    }
    const top = recommendations?.[0];
    return {
      type: 'answer',
      answer: top
        ? top.recommendationReason
        : 'Ask about a specific car model for a detailed explanation.',
    };
  }

  const top = recommendations?.[0];
  return {
    type: 'answer',
    answer: top
      ? `Based on your profile, ${top.maker} ${top.model} (${top.matchPercentage}% match) is your top recommendation. ${top.recommendationReason} Feel free to ask me to compare specific models or explain rankings.`
      : 'I can help once you complete your buying journey questionnaire.',
  };
}

module.exports = {
  rankCars,
  explainRecommendation,
  compareVehicles,
  explainWhyNot,
  answerFollowUp,
  getAllCars: () => cars,
};
