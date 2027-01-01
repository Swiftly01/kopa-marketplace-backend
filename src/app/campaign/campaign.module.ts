import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../domain/users/entities/user.entity';
import { Notification } from '../notification/entities/notification.entity';
import { CampaignController } from './controllers/campaign.controller';
import { CampaignService } from './services/campaign.service';

// Notification and Cloudinary modules are global
@Module({ imports: [TypeOrmModule.forFeature([User, Notification])], controllers: [CampaignController], providers: [CampaignService] })
export class CampaignModule {}
