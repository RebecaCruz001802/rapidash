import 'dotenv/config';

export const JWT_KEY = process.env.JWT_KEY ?? 'carcacha12';
export const EXPIRES_IN = '7d';
export const TOKEN_NAME = 'auth_for_rapidash';