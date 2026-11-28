import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaginationModule } from '../../common/pagination/pagination.module';
import { SellerOnboardingProgress } from '../sellers/entities/seller-onboarding-progress.entity';
import { User } from '../users/entities/user.entity';
import { AdminController } from './controllers/admin.controller';
import { UserFilterProvider } from './providers/user-filter-provider.service';
import { AdminApprovalService } from './services/admin-approval.service';
import { EmailService } from '../../auth/services/email.service';
import { AdminUserService } from './services/admin-user.service';
import { AdminUserController } from './controllers/admin-user.controller';
import { Product } from '../products/entities/product.entity';
import { LodgeModule } from '../lodges/lodge.module';
import { AdminDashboardService } from './services/admin-dashboard.service';
import { SellerExportModule } from './seller-export/seller-export.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, SellerOnboardingProgress, Product]),
    PaginationModule,
    LodgeModule,
    SellerExportModule,
  ],
  providers: [
    AdminDashboardService,
    AdminApprovalService,
    UserFilterProvider,
    EmailService,
    AdminUserService,
  ],
  controllers: [AdminController, AdminUserController],
})
export class AdminModule {}
