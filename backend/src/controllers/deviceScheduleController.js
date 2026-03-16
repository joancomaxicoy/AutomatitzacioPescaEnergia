const deviceScheduleService = require('../services/deviceScheduleService');

class DeviceScheduleController {
    // POST /api/device-schedule/:deviceId - Crear/actualitzar programació
    async upsert(req, res) {
        try {
            const { deviceId } = req.params;
            const scheduleData = req.body;
            
            console.log('📝 Guardant programació per:', deviceId, scheduleData);
            
            const result = await deviceScheduleService.upsertSchedule(deviceId, scheduleData);
            
            res.json({
                success: true,
                message: 'Programació guardada correctament',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error guardant programació:', error);
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET /api/device-schedule/:deviceId - Obtenir programació
    async getByDeviceId(req, res) {
        try {
            const { deviceId } = req.params;
            
            const schedule = await deviceScheduleService.getSchedule(deviceId);
            
            res.json({
                success: true,
                data: schedule
            });
            
        } catch (error) {
            if (error.message.includes('No s\'ha trobat')) {
                res.status(404).json({
                    success: false,
                    message: error.message
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        }
    }

    // GET /api/device-schedule/active/all - Obtenir totes les actives
    async getActive(req, res) {
        try {
            const schedules = await deviceScheduleService.getActiveSchedules();
            
            res.json({
                success: true,
                data: schedules
            });
            
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // DELETE /api/device-schedule/:deviceId - Eliminar programació
    async delete(req, res) {
        try {
            const { deviceId } = req.params;
            
            await deviceScheduleService.deleteSchedule(deviceId);
            
            res.json({
                success: true,
                message: 'Programació eliminada correctament'
            });
            
        } catch (error) {
            if (error.message.includes('No s\'ha trobat')) {
                res.status(404).json({
                    success: false,
                    message: error.message
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        }
    }

    // GET /api/device-schedule/:deviceId/check - Comprovar estat programat
    async checkState(req, res) {
        try {
            const { deviceId } = req.params;
            
            const shouldBeOn = await deviceScheduleService.checkScheduledState(deviceId);
            
            res.json({
                success: true,
                data: {
                    deviceId,
                    shouldBeOn,
                    timestamp: new Date().toISOString()
                }
            });
            
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new DeviceScheduleController();