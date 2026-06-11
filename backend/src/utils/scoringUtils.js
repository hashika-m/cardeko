const WEIGHTS = {
  budget: 0.25,
  fuel: 0.15,
  family: 0.15,
  safety: 0.15,
  mileage: 0.1,
  maintenance: 0.1,
  features: 0.05,
  usage: 0.05,
};

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function scoreBudget(carPrice, budget) {
  if (!budget || budget <= 0) return 0.5;
  if (carPrice <= budget) {
    const ratio = carPrice / budget;
    return clamp(0.7 + ratio * 0.3);
  }
  const overRatio = (carPrice - budget) / budget;
  return clamp(1 - overRatio * 2);
}

function scoreFuel(carFuel, preferredFuel) {
  if (!preferredFuel || preferredFuel === 'any') return 0.75;
  const normalized = preferredFuel.toLowerCase();
  const car = carFuel.toLowerCase();
  if (car === normalized) return 1;
  if (normalized === 'hybrid' && (car.includes('hybrid') || car.includes('cng'))) return 0.85;
  if (normalized === 'electric' && car.includes('electric')) return 1;
  return 0.2;
}

function scoreFamily(carSeats, familySize, bootSpace, bootRequirement) {
  let seatScore = carSeats >= familySize ? 1 : carSeats / familySize;
  if (familySize >= 5 && carSeats >= 7) seatScore = Math.min(1, seatScore + 0.1);
  let bootScore = 0.75;
  if (bootRequirement && bootSpace) {
    bootScore = bootSpace >= bootRequirement ? 1 : bootSpace / bootRequirement;
  } else if (bootRequirement && !bootSpace) {
    bootScore = 0.3;
  }
  return clamp(seatScore * 0.6 + bootScore * 0.4);
}

function scoreSafety(carSafety, priorities = []) {
  const base = carSafety / 5;
  const safetyPriority = priorities.includes('safety');
  return clamp(safetyPriority ? base * 0.7 + base * 0.3 : base);
}

function scoreMileage(carMileage, priorities = []) {
  const normalized = clamp(carMileage / 25);
  const mileagePriority = priorities.includes('mileage');
  return clamp(mileagePriority ? normalized * 0.6 + normalized * 0.4 : normalized);
}

function scoreMaintenance(carMaintenance, priorities = []) {
  const normalized = carMaintenance / 10;
  const maintenancePriority = priorities.includes('maintenance');
  return clamp(maintenancePriority ? normalized : normalized * 0.85 + 0.15);
}

function scoreFeatures(carFeatures, requiredFeatures = []) {
  if (!requiredFeatures.length) return 0.75;
  const matched = requiredFeatures.filter((f) =>
    carFeatures.some((cf) => cf.toLowerCase().includes(f.toLowerCase()))
  ).length;
  return clamp(matched / requiredFeatures.length);
}

function scoreUsage(car, usage) {
  if (!usage) return 0.75;
  const map = {
    city: car.cityDrivingScore / 10,
    highway: car.highwayDrivingScore / 10,
    mixed: (car.cityDrivingScore + car.highwayDrivingScore) / 20,
    offroad: (car.groundClearance >= 200 ? 0.9 : car.groundClearance / 220) * (car.performanceScore / 10),
  };
  return clamp(map[usage] ?? 0.75);
}

function scoreGroundClearance(car, requirement) {
  if (!requirement) return 0.75;
  return clamp(car.groundClearance / requirement);
}

function scoreBrand(carMaker, brandPreferences = []) {
  if (!brandPreferences.length) return 0.75;
  const match = brandPreferences.some(
    (b) => b.toLowerCase() === carMaker.toLowerCase()
  );
  return match ? 1 : 0.4;
}

function scorePerformance(car, preference) {
  if (!preference || preference === 'balanced') return car.performanceScore / 10;
  const perf = car.performanceScore / 10;
  if (preference === 'sporty') return perf;
  if (preference === 'economy') return clamp(1 - perf * 0.3 + (car.mileage / 25) * 0.3);
  return perf;
}

function calculateTotalScore(car, profile) {
  const scores = {
    budget: scoreBudget(car.price, profile.budget),
    fuel: scoreFuel(car.fuelType, profile.fuelType),
    family: scoreFamily(
      car.seatingCapacity,
      profile.familySize,
      car.bootSpace,
      profile.bootSpaceRequirement
    ),
    safety: scoreSafety(car.safetyRating, profile.priorities),
    mileage: scoreMileage(car.mileage, profile.priorities),
    maintenance: scoreMaintenance(car.maintenanceScore, profile.priorities),
    features: scoreFeatures(car.features, profile.featureRequirements),
    usage: scoreUsage(car, profile.usage),
  };

  let total =
    scores.budget * WEIGHTS.budget +
    scores.fuel * WEIGHTS.fuel +
    scores.family * WEIGHTS.family +
    scores.safety * WEIGHTS.safety +
    scores.mileage * WEIGHTS.mileage +
    scores.maintenance * WEIGHTS.maintenance +
    scores.features * WEIGHTS.features +
    scores.usage * WEIGHTS.usage;

  const brandBonus = scoreBrand(car.maker, profile.brandPreferences);
  const clearanceBonus = scoreGroundClearance(car, profile.groundClearanceRequirement);
  const perfBonus = scorePerformance(car, profile.performancePreference);

  total = total * 0.88 + brandBonus * 0.05 + clearanceBonus * 0.04 + perfBonus * 0.03;

  return {
    totalScore: Math.round(clamp(total) * 100),
    breakdown: scores,
  };
}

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

function formatPrice(price) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  return `₹${(price / 100000).toFixed(2)} L`;
}

module.exports = {
  WEIGHTS,
  calculateTotalScore,
  deriveCustomerType,
  formatPrice,
  scoreBudget,
  scoreFuel,
  scoreFamily,
  scoreSafety,
  scoreMileage,
  scoreMaintenance,
  scoreFeatures,
  scoreUsage,
};
