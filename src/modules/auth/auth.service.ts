import { prisma } from '../../core/prisma';
import { hash, compare } from '../../core/utils/hash';
import { signAccessToken, signRefreshToken } from '../../core/utils/jwt';
import { AppError } from '../../core/errors/AppError';
import { z } from 'zod';
import { registerSchema, loginSchema } from './auth.schema';

export const register = async (input: z.infer<typeof registerSchema>['body']) => {
    const existingUser = await prisma.user.findUnique({ where: { email: input.email } });

    if (existingUser) {
        throw new AppError(409, 'User with this email already exists');
    }

    const hashedPassword = await hash(input.password);

    const user = await prisma.user.create({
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

export const login = async (input: z.infer<typeof loginSchema>['body']) => {
    const user = await prisma.user.findUnique({ where: { email: input.email } });

    if (!user) {
        throw new AppError(401, 'Invalid email or password');
    }

    const isPasswordValid = await compare(input.password, user.password);

    if (!isPasswordValid) {
        throw new AppError(401, 'Invalid email or password');
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id });

    return { accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
};
