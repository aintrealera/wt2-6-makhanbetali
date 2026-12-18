const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips.controller');
const calculatorController = require('../controllers/calculator.controller');
const loadTrip = require('../middlewares/load-trip');

router.get('/trips', tripsController.listApi);
router.get('/trips/:id', loadTrip, tripsController.showApi);
router.get('/calculate', calculatorController.calculateApi);
module.exports = router;