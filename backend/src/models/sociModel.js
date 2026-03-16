const db = require('../config/database');

class SociModel {
    // Crear un nou soci
    static async create(sociData) {
        const { cups, nom, percentatge, planta_id, password } = sociData;
        const query = `
            INSERT INTO socis (cups, nom, percentatge, planta_id, password)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, cups, nom, percentatge, planta_id
        `;
        const values = [cups, nom, percentatge || 0, planta_id, password];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Obtenir tots els socis (SENSE PLANTA)
    static async findAll() {
        const query = `
            SELECT id, cups, nom, percentatge, planta_id
            FROM socis
            ORDER BY id
        `;
        const result = await db.query(query);
        return result.rows;
    }

    // Obtenir un soci per ID (SENSE PLANTA)
    static async findById(id) {
        const query = `
            SELECT id, cups, nom, percentatge, planta_id
            FROM socis
            WHERE id = $1
        `;
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Obtenir un soci per CUPS (SENSE PLANTA)
    static async findByCups(cups) {
        const query = `
            SELECT id, cups, nom, percentatge, planta_id
            FROM socis
            WHERE cups = $1
        `;
        const result = await db.query(query, [cups]);
        return result.rows[0];
    }

    // Actualitzar un soci
    static async update(id, sociData) {
        const { cups, nom, percentatge, planta_id, password } = sociData;
        const query = `
            UPDATE socis
            SET cups = COALESCE($1, cups),
                nom = COALESCE($2, nom),
                percentatge = COALESCE($3, percentatge),
                planta_id = COALESCE($4, planta_id),
                password = COALESCE($5, password)
            WHERE id = $6
            RETURNING id, cups, nom, percentatge, planta_id
        `;
        const values = [cups, nom, percentatge, planta_id, password, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Eliminar un soci
    static async delete(id) {
        const query = 'DELETE FROM socis WHERE id = $1 RETURNING id';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Autenticar soci
    static async authenticate(cups, password) {
        const query = `
            SELECT id, cups, nom, percentatge, planta_id
            FROM socis
            WHERE cups = $1 AND password = $2
        `;
        const result = await db.query(query, [cups, password]);
        return result.rows[0];
    }

    
       // Verificar si un CUPS existeix
       static async existsByCups(cups) {
         const query = 'SELECT id FROM socis WHERE cups = $1';
         const result = await db.query(query, [cups]);
         return result.rows.length > 0;
         }

        // Obtindre ID de soci per CUPS
       static async getIdByCups(cups) {
       const query = 'SELECT id FROM socis WHERE cups = $1';
       const result = await db.query(query, [cups]);
       return result.rows[0]?.id || null;
       }
     // backend/src/models/sociModel.js

// Autenticar soci per NOM (no per CUPS)
static async authenticateByNom(nom, password) {
    const query = `
        SELECT id, cups, nom, percentatge, planta_id
        FROM socis
        WHERE nom = $1 AND password = $2
    `;
    const result = await db.query(query, [nom, password]);
    return result.rows[0];
}

// Buscar soci per nom
static async findByNom(nom) {
    const query = `
        SELECT id, cups, nom, percentatge, planta_id
        FROM socis
        WHERE nom = $1
    `;
    const result = await db.query(query, [nom]);
    return result.rows[0];
}  
}

module.exports = SociModel;