const express = require('express');
const router = express.Router();
const deviceTypesController = require('../controllers/deviceTypesController');

router.post('/', deviceTypesController.create);
router.get('/', deviceTypesController.getAll);
router.get('/soci/:sociId', deviceTypesController.getBySoci);
router.delete('/:id', deviceTypesController.delete);

module.exports = router;