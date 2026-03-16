const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');

// Rutes per a dispositius
router.get('/state', deviceController.getAllStates);
router.get('/state/:deviceId', deviceController.getState);
router.get('/cups/:cups', deviceController.getByCups);

module.exports = router;