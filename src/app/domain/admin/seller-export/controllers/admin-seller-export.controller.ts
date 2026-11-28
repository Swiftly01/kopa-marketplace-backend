import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../auth/guards/roles.guard';
import { Roles } from '../../../../auth/decorators/roles.decorator';
import { UserRole } from '../../../../common/enums/roles-enum';
import { ExportSellersQueryDto } from '../dtos/export-sellers-query.dto';
import { SellerExportService } from '../services/seller-export.service';

@Controller('admin/sellers/export')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminSellerExportController {
  constructor(private readonly sellerExportService: SellerExportService) {}

  // GET /admin/sellers/export/pdf
  @Get('pdf')
  @HttpCode(HttpStatus.OK)
  async exportSellersPdf(
    @Query() query: ExportSellersQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const pdf = await this.sellerExportService.exportSellersPdf(query);
    const fileName = `sellers-report-${new Date().toISOString().slice(0, 10)}.pdf`;

    // Tell the browser to download the file
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': pdf.length,
    });
    res.end(pdf);
  }
}
