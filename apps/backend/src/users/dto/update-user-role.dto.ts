import { IsEnum, IsInt, Min } from 'class-validator';
import { UserRole } from '../../auth/enums/user-role.enum/user-role.enum';

export class UpdateUserRoleDto {
  @IsEnum(UserRole)
  role!: UserRole;

  @IsInt()
  @Min(0)
  version?: number;
}