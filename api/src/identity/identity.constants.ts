import { join } from 'path';

export const IDENTITY_DIR = join(process.cwd(), 'uploads', 'identity');
export const IDENTITY_MAX_SIZE = 5 * 1024 * 1024;
export const IDENTITY_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];