// config/mqtt.js
const mqtt = require('mqtt');
const config = require('./env');

const options = {
    username: config.mqtt.user,
    password: config.mqtt.password,
    clientId: `backend_${Math.random().toString(16).substring(2, 8)}`,
    reconnectPeriod: 5000
};

const client = mqtt.connect(config.mqtt.host, options);

client.on('connect', () => {
    console.log('✅ MQTT connectat a:', config.mqtt.host);
});

client.on('error', (err) => {
    console.error('❌ Error MQTT:', err.message);
});

client.on('offline', () => {
    console.log('📴 MQTT offline');
});

client.on('reconnect', () => {
    console.log('🔄 MQTT reconectant...');
});

module.exports = client;