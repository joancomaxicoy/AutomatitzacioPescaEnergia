// src/services/sociService.js
const SociModel = require('../models/sociModel');

class SociService {
    // Crear soci amb validacions
    async createSoci(sociData) {
        // Validar camps obligatoris
        if (!sociData.cups) throw new Error('El CUPS és obligatori');
        if (!sociData.nom) throw new Error('El nom és obligatori');
        if (!sociData.password) throw new Error('La contrasenya és obligatòria');

        // Comprovar si el CUPS ja existeix
        const existingSoci = await SociModel.findByCups(sociData.cups);
        if (existingSoci) throw new Error('Ja existeix un soci amb aquest CUPS');

        // Validar percentatge (0-100)
        if (sociData.percentatge && (sociData.percentatge < 0 || sociData.percentatge > 100)) {
            throw new Error('El percentatge ha d\'estar entre 0 i 100');
        }

        // Crear soci
        return await SociModel.create(sociData);
    }

    // Obtenir tots els socis
    async getAllSocis() {
        return await SociModel.findAll();
    }

    // Obtenir soci per ID
    async getSociById(id) {
        const soci = await SociModel.findById(id);
        if (!soci) throw new Error('Soci no trobat');
        return soci;
    }

    // Obtenir soci per CUPS
    async getSociByCups(cups) {
        const soci = await SociModel.findByCups(cups);
        if (!soci) throw new Error('Soci no trobat');
        return soci;
    }

    // Actualitzar soci
    async updateSoci(id, sociData) {
        // Comprovar si existeix
        const existingSoci = await SociModel.findById(id);
        if (!existingSoci) throw new Error('Soci no trobat');

        // Si s'actualitza el CUPS, comprovar que no estigui en ús
        if (sociData.cups && sociData.cups !== existingSoci.cups) {
            const sociWithCups = await SociModel.findByCups(sociData.cups);
            if (sociWithCups) throw new Error('Ja existeix un soci amb aquest CUPS');
        }

        // Validar percentatge
        if (sociData.percentatge && (sociData.percentatge < 0 || sociData.percentatge > 100)) {
            throw new Error('El percentatge ha d\'estar entre 0 i 100');
        }

        return await SociModel.update(id, sociData);
    }

    // Eliminar soci
    async deleteSoci(id) {
        const soci = await SociModel.findById(id);
        if (!soci) throw new Error('Soci no trobat');
        
        return await SociModel.delete(id);
    }

    // Autenticar soci
    async login(cups, password) {
        if (!cups || !password) {
            throw new Error('CUPS i contrasenya obligatoris');
        }

        const soci = await SociModel.authenticate(cups, password);
        if (!soci) throw new Error('Credencials incorrectes');
        
        return soci;
    }
    // Autenticar soci per NOM
async loginByNom(nom, password) {
    if (!nom || !password) {
        throw new Error('Nom i contrasenya obligatoris');
    }

    const soci = await SociModel.authenticateByNom(nom, password);
    if (!soci) throw new Error('Credencials incorrectes');
    
    return soci;
}
}

module.exports = new SociService();