import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { UserRole } from '../../common/enums/roles-enum';

// Filters for the recipient list
export class CampaignAudienceDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsEnum(UserRole) role?: UserRole;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() channel?: string;
  @IsOptional() @IsInt() @Min(1) page?: number;
}
