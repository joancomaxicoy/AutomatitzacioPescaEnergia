const deviceStateModel = require('../models/deviceStateModel');

class DeviceController {
    // GET /api/devices/state - Obté tots els estats
    async getAllStates(req, res) {
        try {
            const states = await deviceStateModel.getAllLatest();
            res.json({
                success: true,
                data: states
            });
        } catch (error) {
            console.error('❌ Error obtenint estats:', error);
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET /api/devices/state/:deviceId - Obté estat d'un dispositiu
    async getState(req, res) {
        try {
            const state = await deviceStateModel.getLatest(req.params.deviceId);
            if (!state) {
                return res.status(404).json({
                    success: false,
                    message: 'Dispositiu no trobat'
                });
            }
            res.json({
                success: true,
                data: state
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET /api/devices/cups/:cups - Obté dispositius per CUPS
    async getByCups(req, res) {
        try {
            // Aquesta funció necessita ser implementada al model
            const devices = await deviceStateModel.getByCups(req.params.cups);
            res.json({
                success: true,
                data: devices
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new DeviceController();