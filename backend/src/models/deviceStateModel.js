// backend/src/models/deviceStateModel.js
const db = require('../config/database');

class DeviceStateModel {
    // Actualitzar o inserir estat d'un dispositiu
    static async update(deviceId, stateData) {
        const {device_state, mode, power, energy_total,
                cups, device_type, relay_index, 
                emeter_index, soci_id 
              } = stateData;

                
    console.log('🔍 [MODEL] update rebut:', { 
        deviceId, 
        device_state, 
        mode, 
        power, 
        cups,
        energy_total,
        device_type,
        relay_index,
        emeter_index,
        soci_id 
    });
        
        // Primer, intentem obtenir l'soci_id si no ens l'han passat
        let finalSociId = soci_id;
        if (!finalSociId) {
            const sociQuery = 'SELECT id FROM socis WHERE cups = $1';
            const sociResult = await db.query(sociQuery, [deviceId]);
            finalSociId = sociResult.rows[0]?.id;
        }
        
        const query = `
            INSERT INTO device_state ( device_id, state, mode, power, energy_total,
            cups, device_type, relay_index, 
            emeter_index, soci_id, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
            ON CONFLICT (device_id) 
            DO UPDATE SET 
                state = EXCLUDED.state,
                mode = EXCLUDED.mode,
                power = EXCLUDED.power,
                energy_total = EXCLUDED.energy_total,
                cups = EXCLUDED.cups,                    -- <-- ACTUALITZA CUPS
                device_type = EXCLUDED.device_type,
                relay_index = EXCLUDED.relay_index,
                emeter_index = EXCLUDED.emeter_index,
                soci_id = COALESCE(EXCLUDED.soci_id, device_state.soci_id),
                updated_at = NOW()
            RETURNING *
        `;
        
        const values = [deviceId, device_state, mode, power,energy_total, 
                        cups, device_type, relay_index,
                        emeter_index, soci_id
                    ];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Obtenir l'últim estat d'un dispositiu
    static async getLatest(deviceId) {
        const query = `
            SELECT ds.*, s.nom as soci_nom, s.cups 
            FROM device_state ds
            LEFT JOIN socis s ON ds.soci_id = s.id
            WHERE ds.device_id = $1
        `;
        const result = await db.query(query, [deviceId]);
        return result.rows[0];
    }

    // Obtenir tots els estats
    static async getAllLatest() {
        const query = `
            SELECT ds.*, s.nom as soci_nom, s.cups 
            FROM device_state ds
            LEFT JOIN socis s ON ds.soci_id = s.id
            ORDER BY ds.device_id
        `;
        const result = await db.query(query);
        return result.rows;
    }

    // Obtenir estats només de socis vàlids
    static async getValidatedStates() {
        const query = `
            SELECT ds.*, s.nom as soci_nom, s.cups 
            FROM device_state ds
            INNER JOIN socis s ON ds.soci_id = s.id
            ORDER BY ds.updated_at DESC
        `;
        const result = await db.query(query);
        return result.rows;
    }

    // Obtenir dispositius per estat
    static async getByState(state) {
        const query = `
            SELECT ds.*, s.nom as soci_nom 
            FROM device_state ds
            LEFT JOIN socis s ON ds.soci_id = s.id
            WHERE ds.state = $1
            ORDER BY ds.updated_at DESC
        `;
        const result = await db.query(query, [state]);
        return result.rows;
    }
    // Obtenir dispositius per CUPS
static async getByCups(cups) {
    const query = `
        SELECT * FROM device_state 
        WHERE cups = $1
        ORDER BY updated_at DESC
    `;
    const result = await db.query(query, [cups]);
    return result.rows;
}
}

module.exports = DeviceStateModel;