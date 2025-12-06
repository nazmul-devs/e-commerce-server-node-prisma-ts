import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { env } from '../../core/config';

export const signAccessToken = (payload: object) => {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET as Secret, {
        expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    });
};

export const signRefreshToken = (payload: object) => {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET as Secret, {
        expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
    });
};

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, env.JWT_ACCESS_SECRET as Secret);
};

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, env.JWT_REFRESH_SECRET as Secret);
};
