const express = require('express');
const controller = require('../controllers/recommendationController');

const router = express.Router();

router.post('/recommendations', controller.getRecommendations);
router.post('/explain', controller.explainRecommendation);
router.post('/compare', controller.compareVehicles);
router.post('/why-not', controller.explainWhyNot);
router.post('/follow-up', controller.followUp);

module.exports = router;
