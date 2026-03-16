const db = require('../config/database');

class DeviceScheduleModel {
    // Crear o actualitzar programació
    static async upsert(deviceId, data) {
        const { enabled, mode, schedule, timezone } = data;
        
        // Convertir schedule a JSON string si és necessari
        const scheduleJSON = typeof schedule === 'string' ? schedule : JSON.stringify(schedule);
        
        const query = `
            INSERT INTO device_schedule (device_id, enabled, mode, schedule, timezone, updated_at)
            VALUES ($1, $2, $3, $4::jsonb, $5, NOW())
            ON CONFLICT (device_id) 
            DO UPDATE SET 
                enabled = COALESCE(EXCLUDED.enabled, device_schedule.enabled),
                mode = COALESCE(EXCLUDED.mode, device_schedule.mode),
                schedule = COALESCE(EXCLUDED.schedule, device_schedule.schedule),
                timezone = COALESCE(EXCLUDED.timezone, device_schedule.timezone),
                updated_at = NOW()
            RETURNING *
        `;
        
        const values = [deviceId, enabled, mode, scheduleJSON, timezone || 'Europe/Madrid'];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Obtenir programació d'un dispositiu
    static async getByDeviceId(deviceId) {
        const query = 'SELECT * FROM device_schedule WHERE device_id = $1';
        const result = await db.query(query, [deviceId]);
        return result.rows[0];
    }

    // Obtenir tots els dispositius amb programació activada
    static async getEnabled() {
        const query = 'SELECT * FROM device_schedule WHERE enabled = true ORDER BY device_id';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtenir dispositius per mode
    static async getByMode(mode) {
        const query = 'SELECT * FROM device_schedule WHERE mode = $1 ORDER BY device_id';
        const result = await db.query(query, [mode]);
        return result.rows;
    }

    // Eliminar programació
    static async delete(deviceId) {
        const query = 'DELETE FROM device_schedule WHERE device_id = $1 RETURNING device_id';
        const result = await db.query(query, [deviceId]);
        return result.rows[0];
    }

    // Comprovar si un dispositiu hauria d'estar encès en aquest moment
    static async checkShouldBeOn(deviceId, currentTime = new Date()) {
        const schedule = await this.getByDeviceId(deviceId);
        
        if (!schedule || !schedule.enabled || !schedule.schedule) {
            return false;
        }

        const now = currentTime;
        const currentHour = now.getHours().toString().padStart(2,'0') + ':' + 
                           now.getMinutes().toString().padStart(2,'0');
        const currentDay = now.getDay() === 0 ? 7 : now.getDay(); // Convertir diumenge (0) a 7

        // Comprovar cada interval
        for (const interval of schedule.schedule) {
            // Si l'interval té dies especificats, comprovar el dia
            if (interval.days && !interval.days.includes(currentDay)) {
                continue;
            }
            
            if (currentHour >= interval.start && currentHour <= interval.end) {
                return true;
            }
        }
        
        return false;
    }
}

module.exports = DeviceScheduleModel;