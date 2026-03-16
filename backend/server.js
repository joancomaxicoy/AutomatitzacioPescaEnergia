// backend/server.js
const app = require('./src/app');
const db = require('./src/config/database');
const mqttClient = require('./src/config/mqtt');
const mqttHandler = require('./src/mqtt/mqttHandler'); // IMPORTANT: Importem el handler
const config = require('./src/config/env');

const PORT = config.server.port || 3000;

async function startServer() {
    try {
        // 1. Provar connexió PostgreSQL
        await db.query('SELECT NOW()');
        console.log('✅ PostgreSQL connectat');

        // 2. Configurar MQTT i inicialitzar handler
        mqttClient.on('connect', () => {
            console.log('✅ MQTT connectat a:', config.mqtt.host);
            console.log('   Client ID:', mqttClient.options.clientId);
            
            // 🔴 INICIALITZAR EL HANDLER AQUÍ!
            mqttHandler.initialize();
            console.log('✅ MQTT Handler inicialitzat i subscrit als topics');
        });

        mqttClient.on('error', (err) => {
            console.log('⚠️ Error MQTT:', err.message);
        });

        mqttClient.on('offline', () => {
            console.log('📴 MQTT offline');
        });

        mqttClient.on('reconnect', () => {
            console.log('🔄 MQTT reconectant...');
        });

        // 3. Iniciar servidor HTTP
        app.listen(PORT, () => {
            console.log(`✅ Servidor backend escoltant al port ${PORT}`);
            console.log(`   📁 Entorn: ${config.server.nodeEnv}`);
            console.log(`   📡 MQTT Broker: ${config.mqtt.host}`);
            console.log(`   🎨 Frontend: http://localhost:3001`);
            console.log(`   📊 API: http://localhost:${PORT}/api`);
        });

    } catch (error) {
        console.error('❌ Error crític:', error);
        process.exit(1);
    }
}

// Tancament graceful
process.on('SIGINT', () => {
    console.log('\n🛑 Aturant servidor...');
    if (mqttClient.client) {
        mqttClient.client.end();
    }
    process.exit(0);
});

startServer();