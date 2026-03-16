// src/controllers/sociController.js
const sociService = require('../services/sociService');

class SociController {
    // GET /api/socis
    async getAll(req, res) {
        try {
            const socis = await sociService.getAllSocis();
            res.json({
                success: true,
                data: socis
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // GET /api/socis/:id
    async getById(req, res) {
        try {
            const soci = await sociService.getSociById(req.params.id);
            res.json({
                success: true,
                data: soci
            });
        } catch (error) {
            if (error.message === 'Soci no trobat') {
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

    // GET /api/socis/cups/:cups
    async getByCups(req, res) {
        try {
            const soci = await sociService.getSociByCups(req.params.cups);
            res.json({
                success: true,
                data: soci
            });
        } catch (error) {
            if (error.message === 'Soci no trobat') {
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

    // POST /api/socis
    async create(req, res) {
        try {
            const soci = await sociService.createSoci(req.body);
            res.status(201).json({
                success: true,
                message: 'Soci creat correctament',
                data: soci
            });
        } catch (error) {
            if (error.message.includes('obligatori') || error.message.includes('Ja existeix')) {
                res.status(400).json({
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

    // PUT /api/socis/:id
    async update(req, res) {
        try {
            const soci = await sociService.updateSoci(req.params.id, req.body);
            res.json({
                success: true,
                message: 'Soci actualitzat correctament',
                data: soci
            });
        } catch (error) {
            if (error.message === 'Soci no trobat') {
                res.status(404).json({
                    success: false,
                    message: error.message
                });
            } else if (error.message.includes('Ja existeix') || error.message.includes('entre 0 i 100')) {
                res.status(400).json({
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

    // DELETE /api/socis/:id
    async delete(req, res) {
        try {
            await sociService.deleteSoci(req.params.id);
            res.json({
                success: true,
                message: 'Soci eliminat correctament'
            });
        } catch (error) {
            if (error.message === 'Soci no trobat') {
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

    // POST /api/socis/login
    async login(req, res) {
        try {
            const { nom, password } = req.body;
            const soci = await sociService.loginByNom(nom, password);
            
            // Aquí podries generar un JWT token
            res.json({
                success: true,
                message: 'Login correcte',
                data: soci
            });
        } catch (error) {
            res.status(401).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new SociController();