import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async registerUser(createUserDto: CreateUserDto) {
    const existe = await this.userRepository.findOne({
      where: { userEmail: createUserDto.userEmail },
    });
    if (existe) throw new ConflictException('El correo ya está registrado');

    const user = await this.userRepository.save({
      userEmail: createUserDto.userEmail,
      userPassword: bcrypt.hashSync(createUserDto.userPassword, 5),
    });
    return { userId: user.userId, userEmail: user.userEmail };
  }

  async loginUser(loginUserDto: LoginUserDto) {
    const user = await this.userRepository.findOne({
      where: { userEmail: loginUserDto.userEmail },
    });
    if (!user)
      throw new UnauthorizedException('El correo electrónico no está registrado');

    const match = await bcrypt.compare(
      loginUserDto.userPassword,
      user.userPassword,
    );
    if (!match) throw new UnauthorizedException('Contraseña incorrecta');

    const payload = {
      userEmail: user.userEmail,
      userRoles: user.userRoles,
    };
    return this.jwtService.sign(payload);
  }
}