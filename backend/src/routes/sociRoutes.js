// backend/src/routes/sociRoutes.js
const express = require('express');
const router = express.Router();
const sociController = require('../controllers/sociController');

// ✅ PRIMER: Rutes específiques (sense paràmetres)
router.post('/login', sociController.login);        // POST /api/socis/login
router.get('/cups/:cups', sociController.getByCups); // GET /api/socis/cups/:cups

// ✅ DESPRÉS: Rutes amb paràmetres (més genèriques)
router.get('/', sociController.getAll);             // GET /api/socis
router.get('/:id', sociController.getById);         // GET /api/socis/:id
router.post('/', sociController.create);            // POST /api/socis
router.put('/:id', sociController.update);          // PUT /api/socis/:id
router.delete('/:id', sociController.delete);       // DELETE /api/socis/:id

module.exports = router;