import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { User } from '../auth/entities/user.entity';
import { IDENTITY_STATUS } from '../auth/constants/identity-status.constants';
import { IDENTITY_DIR } from './identity.constants';

@Injectable()
export class IdentityService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  private async deleteFile(fileName: string) {
    await unlink(join(IDENTITY_DIR, fileName)).catch(() => {});
  }

  async upload(userEmail: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Debes enviar un archivo');

    const user = await this.userRepository.findOne({ where: { userEmail } });
    if (!user) {
      await this.deleteFile(file.filename);
      throw new NotFoundException('El usuario no existe');
    }

    
    if (user.userIdentityFile) await this.deleteFile(user.userIdentityFile);

    user.userIdentityFile = file.filename;
    user.userIdentityStatus = IDENTITY_STATUS.PENDING;
    await this.userRepository.save(user);

    return {
      message: 'Archivo recibido, está pendiente de revisión',
      status: user.userIdentityStatus,
    };
  }

  async getStatus(userEmail: string) {
    const user = await this.userRepository.findOne({ where: { userEmail } });
    if (!user) throw new NotFoundException('El usuario no existe');
    return {
      userEmail: user.userEmail,
      status: user.userIdentityStatus,
      hasFile: user.userIdentityFile !== null,
    };
  }

  async findPending() {
    const users = await this.userRepository.find({
      where: { userIdentityStatus: IDENTITY_STATUS.PENDING },
    });
    return users.map((user) => ({
      userId: user.userId,
      userEmail: user.userEmail,
      status: user.userIdentityStatus,
    }));
  }

  async getFilePath(userId: string) {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user || !user.userIdentityFile) {
      throw new NotFoundException('Este usuario no ha subido archivo');
    }
    return join(IDENTITY_DIR, user.userIdentityFile);
  }

  async setStatus(userId: string, status: IDENTITY_STATUS) {
    const user = await this.userRepository.findOne({ where: { userId } });
    if (!user) throw new NotFoundException('El usuario no existe');
    if (!user.userIdentityFile) {
      throw new BadRequestException('Este usuario no ha subido archivo');
    }
    user.userIdentityStatus = status;
    await this.userRepository.save(user);
    return { userEmail: user.userEmail, status: user.userIdentityStatus };
  }
}