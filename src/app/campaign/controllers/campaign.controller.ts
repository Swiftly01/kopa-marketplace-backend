import { Body, Controller, Get, Query, FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { UserRole } from '../../common/enums/roles-enum';
import { JwtUser } from '../../common/types/request-with-user.interface';
import { CampaignAudienceDto } from '../dtos/campaign-audience.dto';
import { CreateCampaignDto } from '../dtos/create-campaign.dto';
import { CampaignService } from '../services/campaign.service';

// Admin-only campaign endpoints
@Controller('admin/campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class CampaignController {
  constructor(private readonly campaigns: CampaignService) {}

  @Get('recipients')
  recipients(@Query() query: CampaignAudienceDto) {
    return this.campaigns.recipients(query);
  }

  @Post('image')
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 5_000_000 } }))
  uploadImage(
    @UploadedFile(new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: 5_000_000 }), new FileTypeValidator({ fileType: /image\/(jpeg|png|webp)/ })] }))
    file: Express.Multer.File,
  ) {
    return this.campaigns.uploadImage(file);
  }

  @Post()
  send(@Body() dto: CreateCampaignDto, @CurrentUser() admin: JwtUser) {
    return this.campaigns.send(dto, admin.id);
  }
}
