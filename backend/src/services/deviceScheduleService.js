const DeviceScheduleModel = require('../models/deviceScheduleModel');

class DeviceScheduleService {
    // Crear o actualitzar programació
    async upsertSchedule(deviceId, scheduleData) {
        const { enabled, mode, schedule, timezone } = scheduleData;
        
        // Validacions
        if (!deviceId) {
            throw new Error('El device_id és obligatori');
        }

        // Validar que schedule és un array vàlid
        if (schedule && !Array.isArray(schedule)) {
            throw new Error('El schedule ha de ser un array');
        }

        // Validar format de cada interval
        if (schedule) {
            for (const interval of schedule) {
                if (!interval.start || !interval.end) {
                    throw new Error('Cada interval ha de tenir start i end');
                }
                if (!/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/.test(interval.start)) {
                    throw new Error(`Format d'hora invàlid: ${interval.start}`);
                }
                if (!/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/.test(interval.end)) {
                    throw new Error(`Format d'hora invàlid: ${interval.end}`);
                }
                if (interval.days && !Array.isArray(interval.days)) {
                    throw new Error('days ha de ser un array');
                }
            }
        }

        return await DeviceScheduleModel.upsert(deviceId, {
            enabled: enabled !== undefined ? enabled : true,
            mode: mode || 'timeOn_timeOff',
            schedule: schedule || [],
            timezone: timezone || 'Europe/Madrid'
        });
    }

    // Obtenir programació
    async getSchedule(deviceId) {
        if (!deviceId) {
            throw new Error('El device_id és obligatori');
        }
        
        const schedule = await DeviceScheduleModel.getByDeviceId(deviceId);
        if (!schedule) {
            throw new Error('No s\'ha trobat programació per aquest dispositiu');
        }
        return schedule;
    }

    // Obtenir totes les programacions actives
    async getActiveSchedules() {
        return await DeviceScheduleModel.getEnabled();
    }

    // Eliminar programació
    async deleteSchedule(deviceId) {
        if (!deviceId) {
            throw new Error('El device_id és obligatori');
        }
        
        const result = await DeviceScheduleModel.delete(deviceId);
        if (!result) {
            throw new Error('No s\'ha trobat programació per aquest dispositiu');
        }
        return result;
    }

    // Comprovar estat programat
    async checkScheduledState(deviceId) {
        return await DeviceScheduleModel.checkShouldBeOn(deviceId);
    }
}

module.exports = new DeviceScheduleService();