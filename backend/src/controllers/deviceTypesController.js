const db = require('../config/database');

class DeviceTypesController {
    // POST /api/device-types - Crear un nou tipus de dispositiu
    async create(req, res) {
        try {
            const { device_id, soci_id, cups, device_type, name, category } = req.body;
            
            console.log('📝 Creant device_type:', { device_id, soci_id, cups, device_type, name, category });

            // Validar que tenim les dades mínimes
            if (!device_id || !cups) {
                return res.status(400).json({
                    success: false,
                    message: 'Falten dades obligatòries (device_id, cups)'
                });
            }

            const query = `
                INSERT INTO device_types (device_id, soci_id, cups, device_type, name, category, discovered_at)
                VALUES ($1, $2, $3, $4, $5, $6, NOW())
                RETURNING *
            `;
            
            const values = [device_id, soci_id, cups, device_type, name, category];
            const result = await db.query(query, values);
            
            res.status(201).json({
                success: true,
                message: 'Dispositiu guardat correctament',
                data: result.rows[0]
            });
            
        } catch (error) {
            console.error('❌ Error creant device_type:', error);
            
            // Si és error de clau duplicada
            if (error.code === '23505') {
                return res.status(400).json({
                    success: false,
                    message: 'Aquest dispositiu ja està registrat'
                });
            }
            
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET /api/device-types - Llistar tots
    async getAll(req, res) {
        try {
            const query = `
                SELECT dt.*, s.nom as soci_nom 
                FROM device_types dt
                LEFT JOIN socis s ON dt.soci_id = s.id
                ORDER BY dt.discovered_at DESC
            `;
            const result = await db.query(query);
            
            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET /api/device-types/soci/:sociId - Per soci
    async getBySoci(req, res) {
        try {
            const query = `
                SELECT * FROM device_types 
                WHERE soci_id = $1
                ORDER BY discovered_at DESC
            `;
            const result = await db.query(query, [req.params.sociId]);
            
            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // DELETE /api/device-types/:id - Eliminar
    async delete(req, res) {
        try {
            const query = 'DELETE FROM device_types WHERE id = $1 RETURNING id';
            const result = await db.query(query, [req.params.id]);
            
            if (!result.rows[0]) {
                return res.status(404).json({
                    success: false,
                    message: 'Dispositiu no trobat'
                });
            }
            
            res.json({
                success: true,
                message: 'Dispositiu eliminat correctament'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new DeviceTypesController();