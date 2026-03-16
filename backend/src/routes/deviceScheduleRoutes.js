const express = require('express');
const router = express.Router();
const deviceScheduleController = require('../controllers/deviceScheduleController');

// ✅ ORDRES CORRECTES:
// 1. Primer les rutes més específiques (sense paràmetres)
router.get('/active/all', deviceScheduleController.getActive);

// 2. Després les rutes amb paràmetres
router.post('/:deviceId', deviceScheduleController.upsert);
router.get('/:deviceId', deviceScheduleController.getByDeviceId);
router.delete('/:deviceId', deviceScheduleController.delete);
router.get('/:deviceId/check', deviceScheduleController.checkState);

module.exports = router;