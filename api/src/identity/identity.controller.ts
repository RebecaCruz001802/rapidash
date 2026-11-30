import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { IdentityService } from './identity.service';
import {
  IDENTITY_DIR,
  IDENTITY_MAX_SIZE,
  IDENTITY_TYPES,
} from './identity.constants';
import { Auth } from '../auth/decorators/auth.decorator';
import { UserData } from '../auth/decorators/user.decorator';
import { ROLES } from '../auth/constants/roles.constants';
import { IDENTITY_STATUS } from '../auth/constants/identity-status.constants';

@ApiTags('Identity')
@Controller('identity')
export class IdentityController {
  constructor(private readonly identityService: IdentityService) {}

  @Auth(ROLES.USER)
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          mkdirSync(IDENTITY_DIR, { recursive: true });
          cb(null, IDENTITY_DIR);
        },
        filename: (req, file, cb) => {
          cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      limits: { fileSize: IDENTITY_MAX_SIZE },
      fileFilter: (req, file, cb) => {
        if (!IDENTITY_TYPES.includes(file.mimetype)) {
          return cb(
            new BadRequestException('Solo se permiten archivos JPG, PNG o PDF'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File, @UserData() user: any) {
    return this.identityService.upload(user.userEmail, file);
  }

  @Auth(ROLES.USER)
  @Get('/me')
  getStatus(@UserData() user: any) {
    return this.identityService.getStatus(user.userEmail);
  }

  @Auth(ROLES.ADMIN)
  @Get('/pending')
  findPending() {
    return this.identityService.findPending();
  }

  @Auth(ROLES.ADMIN)
  @Get('/file/:userId')
  async getFile(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Res() res: Response,
  ) {
    const filePath = await this.identityService.getFilePath(userId);
    res.sendFile(filePath);
  }

  @Auth(ROLES.ADMIN)
  @Patch('/:userId/approve')
  approve(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.identityService.setStatus(userId, IDENTITY_STATUS.VERIFIED);
  }

  @Auth(ROLES.ADMIN)
  @Patch('/:userId/reject')
  reject(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.identityService.setStatus(userId, IDENTITY_STATUS.REJECTED);
  }
}7