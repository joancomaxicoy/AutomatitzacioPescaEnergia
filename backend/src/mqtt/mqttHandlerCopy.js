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
        
        // ✅ CORRECTE: Subscriure's a TOTS els topics rellevants
        const topics = [
            'shellies/shellyem/+/relay/+',
            'shellies/shellyem/+/emeter/0/power',
            'Generacio-SalaPolivalent', 
            'Dades-Fotovoltaiques-consum-giravolt32',
            'Generacio-Residencia'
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

    async handleMessage(topic, message) {
        try {
            const payload = message.toString();
            logger.mqtt(`📨 Missatge: ${topic} -> ${payload}`);

                 // Detectar si és un topic de planta (estat actual)
        if (topic === 'Generacio-SalaPolivalent' || topic === 'Dades-Fotovoltaiques-consum-giravolt32' || topic === 'Generacio-Residencia') {
            console.log('🔍 [DEBUG] Topic de planta detectat!');
            await this.handlePlantaMessage(topic, payload);
            return; // IMPORTANT: Sortir després de processar planta
        }

        // Processar topics de Shelly (relay/emeter)

            const parts = topic.split('/');
            
            if (parts.length < 5) { // Necessitem almenys 5 parts per processar
                logger.debug(`Topic massa curt: ${parts.length}`);
                return;
            }
            
            const cups = parts[2];
            const deviceId = parts.slice(0, 3).join('/');
            const type = parts[3];

            logger.debug(`📋 DeviceID: ${deviceId}, CUPS: ${cups}, Tipus: ${type}`);

            // Validar si el CUPS existeix
            const sociExists = await this.validateCups(cups);
            
            if (!sociExists) {
                logger.warn(`⚠️ CUPS no registrat: ${cups} - Missatge ignorat`);
                return;
            }
            
            // ✅ CORRECTE: Processar segons el tipus
            if (type === 'relay') {
                // Format: shellies/shellyem/{cups}/relay/{index}
                const relayIndex = parts[4];
                await this.handleRelayMessage(deviceId, cups, relayIndex, payload);
            } 
            else if (type === 'emeter') {
                // Format: shellies/shellyem/{cups}/emeter/{index}/{measurement}
                const emeterIndex = parts[4];
                const measurement = parts[5];
                
                if (measurement === 'power') {
                    await this.handlePowerMessage(deviceId, cups, emeterIndex, payload);
                }
                // Aquí es podrien afegir voltage, current, etc.
            }
            
        } catch (error) {
            logger.error('Error processant missatge MQTT:', error);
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