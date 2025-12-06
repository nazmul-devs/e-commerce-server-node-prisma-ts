import app from './app';
import { env } from './core/config';
import { logger } from './core/logger';
import { prisma } from './core/prisma';

const startServer = async () => {
    try {
        // Check Database Connection
        await prisma.$connect();
        logger.info('✅ Database connected successfully');

        app.listen(env.PORT, () => {
            logger.info(`🚀 Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
        });
    } catch (error) {
        logger.error('❌ Server failed to start', error);
        process.exit(1);
    }
};

startServer();
