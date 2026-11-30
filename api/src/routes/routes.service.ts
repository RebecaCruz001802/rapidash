import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Route } from './entities/route.entity';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';

@Injectable()
export class RoutesService implements OnModuleInit {
  constructor(
    @InjectRepository(Route)
    private routeRepository: Repository<Route>,
  ) {}

  
  async onModuleInit() {
    const total = await this.routeRepository.count();
    if (total > 0) return;
    await this.routeRepository.save([
      { routeOrigin: 'Oaxaca', routeDestination: 'Puebla', routePrice: 450 },
      { routeOrigin: 'Chihuahua', routeDestination: 'Nuevo León', routePrice: 1100 },
      { routeOrigin: 'Baja California Norte', routeDestination: 'Baja California Sur', routePrice: 1200 },
      { routeOrigin: 'Chihuahua', routeDestination: 'CDMX', routePrice: 1500 },
    ]);
  }

  async create(createRouteDto: CreateRouteDto) {
    const existe = await this.routeRepository.findOne({
      where: {
        routeOrigin: createRouteDto.routeOrigin,
        routeDestination: createRouteDto.routeDestination,
      },
    });
    if (existe) throw new ConflictException('Esa ruta ya existe');
    return this.routeRepository.save(createRouteDto);
  }

  findAll() {
    return this.routeRepository.find();
  }

  async findOne(id: string) {
    const route = await this.routeRepository.findOne({
      where: { routeId: id },
    });
    if (!route) throw new NotFoundException('La ruta no existe');
    return route;
  }

  async update(id: string, updateRouteDto: UpdateRouteDto) {
    const routeToUpdate = await this.routeRepository.preload({
      routeId: id,
      ...updateRouteDto,
    });
    if (!routeToUpdate) throw new NotFoundException('La ruta no existe');
    return this.routeRepository.save(routeToUpdate);
  }

    async remove(id: string) {
    try {
      await this.routeRepository.delete({ routeId: id });
    } catch {
      throw new ConflictException(
        'No se puede eliminar: ya hay boletos comprados',
      );
    }
    return { message: 'Ruta eliminada' };
  }
}