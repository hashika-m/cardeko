const engine = require('../services/recommendationEngine');

function getRecommendations(req, res) {
  try {
    const profile = req.body;
    if (!profile || !profile.budget) {
      return res.status(400).json({ error: 'Customer profile with budget is required' });
    }
    const result = engine.rankCars(profile);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate recommendations', details: error.message });
  }
}

function explainRecommendation(req, res) {
  try {
    const { carId, profile } = req.body;
    if (!carId || !profile) {
      return res.status(400).json({ error: 'carId and profile are required' });
    }
    const result = engine.explainRecommendation(carId, profile);
    if (!result) return res.status(404).json({ error: 'Vehicle not found' });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to explain recommendation', details: error.message });
  }
}

function compareVehicles(req, res) {
  try {
    const { carIds } = req.body;
    if (!carIds || carIds.length < 2) {
      return res.status(400).json({ error: 'At least two carIds are required' });
    }
    const result = engine.compareVehicles(carIds);
    if (!result) return res.status(400).json({ error: 'Could not compare vehicles' });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to compare vehicles', details: error.message });
  }
}

function explainWhyNot(req, res) {
  try {
    const { carName, profile } = req.body;
    if (!carName || !profile) {
      return res.status(400).json({ error: 'carName and profile are required' });
    }
    const result = engine.explainWhyNot(carName, profile);
    if (result.error) return res.status(404).json(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to explain ranking', details: error.message });
  }
}

function followUp(req, res) {
  try {
    const { question, profile, recommendations } = req.body;
    if (!question) {
      return res.status(400).json({ error: 'question is required' });
    }
    const result = engine.answerFollowUp(question, profile, recommendations);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process question', details: error.message });
  }
}

module.exports = {
  getRecommendations,
  explainRecommendation,
  compareVehicles,
  explainWhyNot,
  followUp,
};
