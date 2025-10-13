const pino = require('pino');

module.exports = pino({
    level: process.env.PINO_LOG_LEVEL || 'info',
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
        level: (label) => {
            return { level: label.toUpperCase() }
        },
        bindings: ({ pid, hostname, version }) => {
            return {
                processId: pid,
                host: hostname,
                nodeVersion: version
            }
        }
    }
})
