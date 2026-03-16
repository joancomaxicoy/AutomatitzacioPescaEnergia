// backend/src/models/plantaEstatModel.js
const db = require('../config/database');

class PlantaEstatModel {
    // Actualitzar estat d'una planta (UPSERT)
    static async update(nomPlanta, data) {
        const { potencia, energia_avui, energia_total } = data;
        
        const query = `
            INSERT INTO planta_estat (nom_planta, potencia, energia_avui, energia_total, updated_at)
            VALUES ($1, $2, $3, $4, NOW())
            ON CONFLICT (nom_planta) 
            DO UPDATE SET 
                potencia = EXCLUDED.potencia,
                energia_avui = EXCLUDED.energia_avui,
                energia_total = EXCLUDED.energia_total,
                updated_at = NOW()
            RETURNING *
        `;
        
        const values = [nomPlanta, potencia, energia_avui, energia_total];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Obtenir estat d'una planta
    static async getByNom(nomPlanta) {
        const query = 'SELECT * FROM planta_estat WHERE nom_planta = $1';
        const result = await db.query(query, [nomPlanta]);
        return result.rows[0];
    }

    // Obtenir estat de totes les plantes
    static async getAll() {
        const query = 'SELECT * FROM planta_estat ORDER BY nom_planta';
        const result = await db.query(query);
        return result.rows;
    }
}

module.exports = PlantaEstatModel;