import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString } from 'class-validator';
import { SellerVerificationStatusEnum } from '../../../../common/enums/seller-verification-status.enum';
import { UserStatus } from '../../../../common/enums/user-status.enum';

// Optional filters the frontend can send when exporting sellers
export class ExportSellersQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @IsOptional()
  @IsEnum(SellerVerificationStatusEnum)
  verificationStatus?: SellerVerificationStatusEnum;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;
}
