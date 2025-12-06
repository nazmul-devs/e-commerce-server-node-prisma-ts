module.exports = {
    apps: [
        {
            name: 'e-commerce-server',
            script: './dist/server.js',
            instances: 'max', // Use all available cores
            exec_mode: 'cluster',
            autorestart: true,
            watch: false,
            max_memory_restart: '1G',
            env: {
                NODE_ENV: 'development',
            },
            env_production: {
                NODE_ENV: 'production',
            },
        },
    ],
};
