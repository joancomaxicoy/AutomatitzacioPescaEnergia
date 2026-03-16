// backend/src/mqtt/mqttHandler.js
const mqttClient = require('../config/mqtt');
const deviceStateModel = require('../models/deviceStateModel');
const sociModel = require('../models/sociModel');
const plantaEstatModel = require('../models/plantaEstatModel');
const logger = require('../utils/logger');

class MqttHandler {
    constructor() {
        this.deviceStates = new Map();
        this.validatedDevices = new Set();
        this.initialized = false;
    }

    initialize() {
        if (this.initialized) {
            logger.warn('⚠️ MQTT Handler ja estava inicialitzat');
            return;
        }

        logger.info('Inicialitzant MQTT Handler...');
        
        // ✅ Subscriure's a TOTS els topics rellevants
        const topics = [
            'shellies/shellyem/+/relay/+',
            'shellies/shellyem/+/emeter/0/power',
             'shellies/shellyem/+/emeter/0/total', 
            'Generacio-SalaPolivalent', 
            'Dades-Fotovoltaiques-consum-giravolt32',
            'Generacio-Residencia',
            '+/+/status/switch:0'  // 👈 Afegit per als nous dispositius
        ];
        
        topics.forEach(topic => {
            mqttClient.subscribe(topic);
            logger.info(`   📥 Subscrit a: ${topic}`);
        });
        
        // Assignar el handler de missatges
        mqttClient.on('message', this.handleMessage.bind(this));
        
        this.initialized = true;
        logger.info('✅ MQTT Handler inicialitzat correctament');
    }

    // Mètode per validar CUPS
    isValidCups(cups) {
        if (!cups || typeof cups !== 'string') return false;
        // Patró flexible: comença per ES i té entre 20-24 caràcters alfanumèrics
        const flexiblePattern = /^ES[A-Z0-9]{18,22}$/;
        return flexiblePattern.test(cups);
    }

    async handleMessage(topic, message) {
        try {
            const payload = message.toString();
            logger.mqtt(`📨 Missatge: ${topic} -> ${payload}`);

            const parts = topic.split('/');
            
            // PATRÓ 1: Temes de planta (hardcoded)
            const plantes = [
                'Generacio-SalaPolivalent',
                'Dades-Fotovoltaiques-consum-giravolt32',
                'Generacio-Residencia'
            ];
            
            if (plantes.includes(topic)) {
                console.log('🔍 [DEBUG] Topic de planta detectat!');
                await this.handlePlantaMessage(topic, payload);
                return;
            }
            
            // PATRÓ 2: nom/cups/status/switch:index (nous dispositius)
            if (parts.length === 4 && 
                parts[2] === 'status' && 
                parts[3].startsWith('switch:') &&
                this.isValidCups(parts[1])) {
                
                console.log('🔍 [DEBUG] Dispositiu tipus switch detectat!');
                await this.handleSwitchMessage(parts[0], parts[1], parts[3], payload);
                return;
            }
            
            // PATRÓ 3: shellies/shellyem/cups/... (dispositius Shelly EM)
            if (parts.length >= 4 && 
                parts[0] === 'shellies' && 
                parts[1] === 'shellyem' &&
                this.isValidCups(parts[2])) {
                
                console.log('🔍 [DEBUG] Dispositiu Shelly EM detectat!');
                await this.handleShellyEMMessage(parts, payload);
                return;
            }
            
            // PATRÓ 4: Detecció genèrica - si algun segment sembla un CUPS
            for (let i = 0; i < parts.length; i++) {
                if (this.isValidCups(parts[i])) {
                    const cups = parts[i];
                    const prefix = parts.slice(0, i).join('/');
                    const suffix = parts.slice(i + 1).join('/');
                    
                    logger.info(`🔍 CUPS detectat a la posició ${i}: ${cups}`);
                    logger.debug(`   Prefix: ${prefix}, Sufix: ${suffix}`);
                    
                    // De moment només loguegem, després es pot implementar
                    // await this.handleGenericDevice(prefix, cups, suffix, payload);
                    break;
                }
            }
            
            logger.debug(`📋 Topic no reconegut: ${topic}`);
            
        } catch (error) {
            logger.error('Error processant missatge MQTT:', error);
        }
    }

    async handleShellyEMMessage(parts, payload) {
        const cups = parts[2];
        const deviceId = parts.slice(0, 3).join('/');
        const type = parts[3];

        logger.debug(`📋 Shelly EM: DeviceID: ${deviceId}, CUPS: ${cups}, Tipus: ${type}`);

        // Validar si el CUPS existeix
        const sociExists = await this.validateCups(cups);
        
        if (!sociExists) {
            logger.warn(`⚠️ CUPS no registrat: ${cups} - Missatge ignorat`);
            return;
        }
        
        if (type === 'relay') {
            const relayIndex = parts[4];
            await this.handleRelayMessage(deviceId, cups, relayIndex, payload);
        } 
        else if (type === 'emeter') {
            const emeterIndex = parts[4];
            const measurement = parts[5];
            
            if (measurement === 'power') {
                await this.handlePowerMessage(deviceId, cups, emeterIndex, payload);
            }
               if (measurement === 'total') {
            await this.handleEnergyMessage(deviceId, cups, emeterIndex, payload);
        }
        }
    }

    async handleSwitchMessage(deviceNom, cups, switchInfo, payload) {
        console.log('🔍 [DEBUG] handleSwitchMessage CRIDAT!', { deviceNom, cups, switchInfo, payload });
        
        try {
            const data = JSON.parse(payload);
            const deviceId = `${deviceNom}/${cups}`; // Ex: "acs/ES0031448359884002CZ0F"
            const index = parseInt(switchInfo.split(':')[1]); // 0, 1, etc.
            
            console.log('🔍 [DEBUG] Dades:', {
                deviceId,
                cups,
                index,
                output: data.output,
                apower: data.apower
            });

            // Validar si el CUPS existeix
            const sociExists = await this.validateCups(cups);
            
            if (!sociExists) {
                logger.warn(`⚠️ CUPS no registrat: ${cups} - Missatge ignorat`);
                return;
            }

            // Obtenir l'soci_id
            const sociId = await sociModel.getIdByCups(cups);

            // Preparar estat per guardar
            const currentState = this.deviceStates.get(deviceId) || {
                cups: cups,
                device_type: 'shelly_switch'
            };
            
            // Actualitzar amb les noves dades
            currentState.state = data.output ? 'on' : 'off';
            currentState.mode = 'manual';
            currentState.power = data.apower || 0;
            currentState.relay_index = index; // Fem servir relay_index per als switches
            currentState.energy_total = data.aenergy.total
            
            this.deviceStates.set(deviceId, currentState);
            
            // Guardar a la base de dades
            await deviceStateModel.update(deviceId, {
                device_state: currentState.state,
                mode: currentState.mode,
                power: currentState.power,
                energy_total: currentState.energy_total,
                cups: cups,
                device_type: 'shelly_switch',
                relay_index: index,
                soci_id: sociId
            });
            
            logger.info(`🔌 Switch ${deviceId}: ${currentState.state}, ${currentState.power}W, Energy: ${currentState.energy_total || 0}kWh  (CUPS: ${cups})`);
            
        } catch (error) {
            console.error('❌ Error a handleSwitchMessage:', error);
            logger.error('Error processant missatge switch:', error);
        }
    }

    async validateCups(cups) {
        try {
            if (this.validatedDevices.has(cups)) {
                return true;
            }
            
            const exists = await sociModel.existsByCups(cups);
            
            if (exists) {
                this.validatedDevices.add(cups);
                logger.info(`✅ CUPS validat: ${cups}`);
            }
            
            return exists;
            
        } catch (error) {
            logger.error(`Error validant CUPS ${cups}:`, error);
            return false;
        }
    }

    async handleRelayMessage(deviceId, cups, relayIndex, state) {
        console.log('🔍 [DEBUG] handleRelayMessage CRIDAT!', { 
            deviceId, 
            cups, 
            relayIndex, 
            state 
        });
        
        try {
            const currentState = this.deviceStates.get(deviceId) || {
                cups: cups,
                device_type: 'shellyem'
            };
            
            currentState.state = state;
            currentState.mode = 'manual';
            currentState.relay_index = parseInt(relayIndex);
            
            this.deviceStates.set(deviceId, currentState);
            
            await this.saveDeviceState(deviceId, cups);
            
            logger.info(`📊 Relay ${deviceId}: ${state} (CUPS: ${cups})`);
            
        } catch (error) {
            logger.error('Error en relay message:', error);
        }
    }

    async handlePowerMessage(deviceId, cups, emeterIndex, power) {
        console.log('🔍 [DEBUG] handlePowerMessage CRIDAT!', { 
            deviceId, 
            cups, 
            emeterIndex,
            power
        });
        
        try {
            const currentState = this.deviceStates.get(deviceId) || {
                cups: cups,
                device_type: 'shellyem'
            };
            
            // ✅ Guardem el power i l'índex
            currentState.power = parseFloat(power);
            currentState.emeter_index = parseInt(emeterIndex);
    
            
            this.deviceStates.set(deviceId, currentState);
            
            await this.saveDeviceState(deviceId, cups);
            
            logger.info(`⚡ Power ${deviceId}: ${power}W (CUPS: ${cups}, EMETER: ${emeterIndex})`);
            
        } catch (error) {
            logger.error('Error en power message:', error);
        }
    }

    // Afegir aquest mètode a mqttHandler.js

async handleEnergyMessage(deviceId, cups, emeterIndex, total) {
    console.log('🔍 [DEBUG] handleEnergyMessage CRIDAT!', { 
        deviceId, 
        cups, 
        emeterIndex,
        total 
    });
    
    try {
        const currentState = this.deviceStates.get(deviceId) || {
            cups: cups,
            device_type: 'shellyem'
        };
        
        // Guardar l'energia total (convertir a kWh si cal)
        // Si el valor és en Wh, dividir per 1000 per tenir kWh
        currentState.energy_total = parseFloat(total);// / 1000; // Assume que ve en Wh
        
        this.deviceStates.set(deviceId, currentState);
        
        await this.saveDeviceState(deviceId, cups);
        
        logger.info(`🔋 Energy ${deviceId}: ${currentState.energy_total}kWh (CUPS: ${cups}, EMETER: ${emeterIndex})`);
        
    } catch (error) {
        console.error('❌ Error a handleEnergyMessage:', error);
        logger.error('Error processant missatge energy:', error);
    }
}

    async handlePlantaMessage(topic, payload) {
        console.log('🔍 [DEBUG] handlePlantaMessage CRIDAT!', { topic, payload });
        
        try {
            // El topic és el nom de la planta
            const nomPlanta = topic;
            
            // Extreure les dades necessàries del payload
            const data = JSON.parse(payload);
            
            console.log('🔍 [DEBUG] Dades parsejades:', data);
            
            // Preparar dades per guardar (només l'estat actual)
            const estat = {
                potencia: data.potenciaFotovoltaica || 0,
                energia_avui: data.e_total_dia_fotovoltaica || 0,
                energia_total: data.e_total_fotovoltaica || 0
            };
            
            console.log('🔍 [DEBUG] Estat a guardar:', estat);
            
            // Guardar a la base de dades (UPSERT - actualitza si existeix)
            const result = await plantaEstatModel.update(nomPlanta, estat);
            
            console.log('🔍 [DEBUG] Resultat guardat:', result);
            logger.info(`✅ Estat de planta actualitzat per ${nomPlanta}: ${estat.potencia}W, ${estat.energia_avui}kWh avui, ${estat.energia_total}kWh total`);
            
        } catch (error) {
            console.error('❌ [DEBUG] Error a handlePlantaMessage:', error);
            logger.error('Error processant missatge de planta:', error);
        }
    }

    async saveDeviceState(deviceId, cups) {
        console.log('🔍 [DEBUG] saveDeviceState CRIDAT!', { deviceId, cups });
        
        try {
            const state = this.deviceStates.get(deviceId);
            if (!state) {
                console.log('⚠️ [DEBUG] No hi ha estat per', deviceId);
                return;
            }
            
            console.log('🔍 [DEBUG] Estat a guardar:', JSON.stringify(state, null, 2));
            
            // Obtenir l'soci_id pel CUPS
            const sociId = await sociModel.getIdByCups(cups);
            
            // ✅ Preparem les dades per guardar
            const updateData = {
                device_state: state.state || 'unknown',
                mode: state.mode || 'manual',
                power: state.power, // No posar || 0 aquí!
                cups: cups,
                device_type: state.device_type || 'shellyem',
                relay_index: state.relay_index,
                emeter_index: state.emeter_index,
                 energy_total: state.energy_total,  // 👈 AFEGIR AQUESTA LÍNIA
                soci_id: sociId
            };
            
            console.log('🔍 [DEBUG] Dades a enviar a model:', updateData);
            
            await deviceStateModel.update(deviceId, updateData);
            
            logger.debug(`💾 Estat guardat per ${deviceId}`);
            
        } catch (error) {
            console.error('❌ [DEBUG] Error a saveDeviceState:', error);
            logger.error('Error guardant estat:', error);
        }
    }
}

module.exports = new MqttHandler();