import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import {
  CATEGORY_ICON_FORMAT_MESSAGE,
  CATEGORY_ICON_MAX_LENGTH,
  CATEGORY_ICON_PATTERN,
} from '../constants/category-icon.constants';

/**
 * CREATE CATEGORY
 */
export class CreateCategoryDto {
  @IsString()
  @Length(2, 100)
  code!: string;

  @IsString()
  @Length(2, 100)
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(CATEGORY_ICON_MAX_LENGTH)
  @Matches(CATEGORY_ICON_PATTERN, { message: CATEGORY_ICON_FORMAT_MESSAGE })
  icon?: string;

  @IsUUID()
  @IsOptional()
  parentId?: string;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(0)
  sortOrder?: number;
}
