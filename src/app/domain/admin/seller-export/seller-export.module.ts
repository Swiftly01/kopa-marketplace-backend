import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../users/entities/user.entity';
import { AdminSellerExportController } from './controllers/admin-seller-export.controller';
import { SellerReportPdfBuilder } from './pdf/seller-report.pdf-builder';
import { SellerExportService } from './services/seller-export.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [AdminSellerExportController],
  providers: [SellerExportService, SellerReportPdfBuilder],
})
export class SellerExportModule {}
