"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const config_1 = require("./core/config");
const logger_1 = require("./core/logger");
const prisma_1 = require("./core/prisma");
const startServer = async () => {
    try {
        // Check Database Connection
        await prisma_1.prisma.$connect();
        logger_1.logger.info('✅ Database connected successfully');
        app_1.default.listen(config_1.env.PORT, () => {
            logger_1.logger.info(`🚀 Server running on port ${config_1.env.PORT} in ${config_1.env.NODE_ENV} mode`);
        });
    }
    catch (error) {
        logger_1.logger.error('❌ Server failed to start', error);
        process.exit(1);
    }
};
startServer();
