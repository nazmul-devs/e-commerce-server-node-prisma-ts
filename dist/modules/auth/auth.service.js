"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const prisma_1 = require("../../core/prisma");
const hash_1 = require("../../core/utils/hash");
const jwt_1 = require("../../core/utils/jwt");
const AppError_1 = require("../../core/errors/AppError");
const register = async (input) => {
    const existingUser = await prisma_1.prisma.user.findUnique({ where: { email: input.email } });
    if (existingUser) {
        throw new AppError_1.AppError(409, 'User with this email already exists');
    }
    const hashedPassword = await (0, hash_1.hash)(input.password);
    const user = await prisma_1.prisma.user.create({
        data: {
            name: input.name,
            email: input.email,
            password: hashedPassword,
            role: input.role || 'CUSTOMER',
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
        },
    });
    return user;
};
exports.register = register;
const login = async (input) => {
    const user = await prisma_1.prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
        throw new AppError_1.AppError(401, 'Invalid email or password');
    }
    const isPasswordValid = await (0, hash_1.compare)(input.password, user.password);
    if (!isPasswordValid) {
        throw new AppError_1.AppError(401, 'Invalid email or password');
    }
    const accessToken = (0, jwt_1.signAccessToken)({ userId: user.id, role: user.role });
    const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user.id });
    return { accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
};
exports.login = login;
