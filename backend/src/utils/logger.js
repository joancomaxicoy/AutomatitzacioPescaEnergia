// backend/src/utils/logger.js

// Colors per a la consola
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    underscore: '\x1b[4m',
    blink: '\x1b[5m',
    reverse: '\x1b[7m',
    hidden: '\x1b[8m',
    
    fg: {
        black: '\x1b[30m',
        red: '\x1b[31m',
        green: '\x1b[32m',
        yellow: '\x1b[33m',
        blue: '\x1b[34m',
        magenta: '\x1b[35m',
        cyan: '\x1b[36m',
        white: '\x1b[37m',
        crimson: '\x1b[38m'
    },
    bg: {
        black: '\x1b[40m',
        red: '\x1b[41m',
        green: '\x1b[42m',
        yellow: '\x1b[43m',
        blue: '\x1b[44m',
        magenta: '\x1b[45m',
        cyan: '\x1b[46m',
        white: '\x1b[47m',
        crimson: '\x1b[48m'
    }
};

// Funció per obtenir la data/hora actual formatejada
const getTimestamp = () => {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 19);
};

// Logger amb diferents nivells
const logger = {
    info: (...args) => {
        console.log(
            colors.fg.green,
            `[${getTimestamp()}] ℹ️ INFO:`,
            ...args,
            colors.reset
        );
    },
    
    error: (...args) => {
        console.error(
            colors.fg.red,
            `[${getTimestamp()}] ❌ ERROR:`,
            ...args,
            colors.reset
        );
    },
    
    warn: (...args) => {
        console.warn(
            colors.fg.yellow,
            `[${getTimestamp()}] ⚠️ WARNING:`,
            ...args,
            colors.reset
        );
    },
    
    debug: (...args) => {
        if (process.env.NODE_ENV === 'development') {
            console.log(
                colors.fg.cyan,
                `[${getTimestamp()}] 🔍 DEBUG:`,
                ...args,
                colors.reset
            );
        }
    },
    
    success: (...args) => {
        console.log(
            colors.fg.green + colors.bright,
            `[${getTimestamp()}] ✅ SUCCESS:`,
            ...args,
            colors.reset
        );
    },
    
    mqtt: (...args) => {
        console.log(
            colors.fg.magenta,
            `[${getTimestamp()}] 📡 MQTT:`,
            ...args,
            colors.reset
        );
    },
    
    db: (...args) => {
        console.log(
            colors.fg.blue,
            `[${getTimestamp()}] 🗄️ DB:`,
            ...args,
            colors.reset
        );
    },
    
    // Per a logs sense format especial
    log: (...args) => {
        console.log(
            colors.fg.white,
            `[${getTimestamp()}]`,
            ...args,
            colors.reset
        );
    }
};

module.exports = logger;