import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';

// every create field becomes optional and keeps its validation rules
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
