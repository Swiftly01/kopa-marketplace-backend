import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsIn, IsNotEmpty, IsOptional, IsString, IsUrl, IsUUID, MaxLength } from 'class-validator';
import { NotificationChannel } from '../../notification/enums/notification-channel.enum';

import { UserRole } from '../../common/enums/roles-enum';

// Payload sent by the admin campaign composer
export class CreateCampaignDto {
  @IsString() @IsNotEmpty() @MaxLength(120) title!: string;
  @IsString() @IsNotEmpty() @MaxLength(3000) message!: string;
  @IsOptional() @IsUrl({ protocols: ['https'], require_protocol: true }) imageUrl?: string;
  @IsOptional() @IsUrl({ protocols: ['https'], require_protocol: true }) linkUrl?: string;
  @IsArray() @ArrayMinSize(1) @IsIn([NotificationChannel.EMAIL, NotificationChannel.PUSH], { each: true }) channels!: NotificationChannel[];
  @IsOptional() @IsArray() @IsUUID('4', { each: true }) userIds?: string[];
  @IsOptional() @IsEnum(UserRole) roleFilter?: UserRole;
  @IsOptional() @IsBoolean() testOnly?: boolean;
}
