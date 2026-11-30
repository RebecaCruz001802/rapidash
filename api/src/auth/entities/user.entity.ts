import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IDENTITY_STATUS } from '../constants/identity-status.constants';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  userId: string;

  @Column('text', { unique: true })
  userEmail: string;

  @Column('text')
  userPassword: string;

  @Column('simple-array', { default: 'User' })
  userRoles: string[];

  @Column('text', { default: IDENTITY_STATUS.NONE })
  userIdentityStatus: string;

  @Column('text', { nullable: true })
  userIdentityFile: string | null;
}