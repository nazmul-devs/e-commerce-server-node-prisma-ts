"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const compression_1 = __importDefault(require("compression"));
const morgan_1 = __importDefault(require("morgan"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const hpp_1 = __importDefault(require("hpp"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const config_1 = require("./core/config");
const logger_1 = require("./core/logger");
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./core/swagger");
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const category_routes_1 = __importDefault(require("./modules/category/category.routes"));
const product_routes_1 = __importDefault(require("./modules/product/product.routes"));
const cart_routes_1 = __importDefault(require("./modules/cart/cart.routes"));
const order_routes_1 = __importDefault(require("./modules/order/order.routes"));
const coupon_routes_1 = __importDefault(require("./modules/coupon/coupon.routes"));
const payment_routes_1 = __importDefault(require("./modules/payment/payment.routes"));
const review_routes_1 = __importDefault(require("./modules/review/review.routes"));
const app = (0, express_1.default)();
// Global Middlewares
// Set security HTTP headers
app.use((0, helmet_1.default)());
// Development logging
if (process.env.NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
// Limit requests from same API
const limiter = (0, express_rate_limit_1.default)({
    max: 100,
    windowMs: 60 * 60 * 1000,
    message: 'Too many requests from this IP, please try again in an hour!',
});
app.use('/api', limiter);
// Body parser, reading data from body into req.body
app.use(express_1.default.json({ limit: '10kb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10kb' }));
app.use((0, cookie_parser_1.default)());
// Prevent parameter pollution
app.use((0, hpp_1.default)());
// Compression
app.use((0, compression_1.default)());
// CORS
app.use((0, cors_1.default)());
// Health Check
app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Swagger Docs configuration
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.specs));
// Routes
app.use('/api/v1/auth', auth_routes_1.default);
app.use('/api/v1/categories', category_routes_1.default);
app.use('/api/v1/products', product_routes_1.default);
app.use('/api/v1/cart', cart_routes_1.default);
app.use('/api/v1/orders', order_routes_1.default);
app.use('/api/v1/coupons', coupon_routes_1.default);
app.use('/api/v1/payments', payment_routes_1.default);
app.use('/api/v1/reviews', review_routes_1.default);
// Global Error Handler
app.use((err, _req, res, _next) => {
    logger_1.logger.error(err.message);
    res.status(500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(config_1.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});
exports.default = app;
