import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { User } from '../../../users/entities/user.entity';
import { Product } from '../../../products/entities/product.entity';
import { UserRole } from '../../../../common/enums/roles-enum';
import { AppLogger } from '../../../../logger/logger.service';
import { ExportSellersQueryDto } from '../dtos/export-sellers-query.dto';
import { SellerExportRow } from '../interfaces/seller-export-row.interface';
import { SellerReportPdfBuilder } from '../pdf/seller-report.pdf-builder';
import { SellerRawRow } from '../interfaces/seller-raw-row.interface';

@Injectable()
export class SellerExportService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly pdfBuilder: SellerReportPdfBuilder,
    private readonly logger: AppLogger,
  ) {}

  // Public entry point: fetch rows then render them as a PDF buffer
  async exportSellersPdf(query: ExportSellersQueryDto): Promise<Buffer> {
    this.logger.log('Exporting sellers to PDF');

    const rows = await this.getSellerRows(query);

    return this.pdfBuilder.build(rows);
  }

  // Load sellers with product counts in a single query
  private async getSellerRows(
    query: ExportSellersQueryDto,
  ): Promise<SellerExportRow[]> {
    const qb = this.userRepository
      .createQueryBuilder('seller')
      .leftJoin('seller.sellerOnboarding', 'onboarding')
      .leftJoin(Product, 'product', 'product.sellerId = seller.id')
      .select('seller.id', 'id')
      .addSelect('seller.firstName', 'firstName')
      .addSelect('seller.lastName', 'lastName')
      .addSelect('seller.email', 'email')
      .addSelect('seller.phoneNumber', 'phoneNumber')
      .addSelect('seller.status', 'accountStatus')
      .addSelect('seller.sellerAverageRating', 'averageRating')
      .addSelect('seller.createdAt', 'joinedAt')
      .addSelect('onboarding.status', 'verificationStatus')
      .addSelect("onboarding.storeProfileData ->> 'storeName'", 'storeName')
      .addSelect(
        'COUNT(product.id) FILTER (WHERE product.deletedAt IS NULL)',
        'totalProducts',
      )
      .addSelect(
        "COUNT(product.id) FILTER (WHERE product.status = 'active' AND product.deletedAt IS NULL)",
        'activeProducts',
      )
      .addSelect(
        'MAX(product.createdAt) FILTER (WHERE product.deletedAt IS NULL)',
        'lastPostedAt',
      )
      .where('seller.role = :role', { role: UserRole.SELLER })
      .groupBy('seller.id')
      .addGroupBy('onboarding.id')
      .orderBy('seller.createdAt', 'DESC');

    this.applyFilters(qb, query);

    const raw = await qb.getRawMany<SellerRawRow>();

    return raw.map((r) => this.toRow(r));
  }

  // Apply optional filters from the query string
  private applyFilters(
    qb: SelectQueryBuilder<User>,
    query: ExportSellersQueryDto,
  ): void {
    if (query.status) {
      qb.andWhere('seller.status = :status', { status: query.status });
    }

    if (query.verificationStatus) {
      qb.andWhere('onboarding.status = :verificationStatus', {
        verificationStatus: query.verificationStatus,
      });
    }

    if (query.search) {
      qb.andWhere(
        `(LOWER(seller.email) LIKE LOWER(:search)
          OR LOWER(seller.firstName) LIKE LOWER(:search)
          OR LOWER(seller.lastName) LIKE LOWER(:search))`,
        { search: `%${query.search}%` },
      );
    }

    if (query.startDate) {
      qb.andWhere('seller.createdAt >= :startDate', {
        startDate: query.startDate,
      });
    }

    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setHours(23, 59, 59, 999);
      qb.andWhere('seller.createdAt <= :endDate', { endDate });
    }
  }

  // Map a raw DB row into the export row shape
  // Map a raw DB row into the export row shape
  private toRow(r: SellerRawRow): SellerExportRow {
    return {
      fullName: `${r.firstName} ${r.lastName}`.trim(),
      email: r.email,
      phoneNumber: r.phoneNumber ?? 'N/A',
      storeName: r.storeName ?? 'N/A',
      verificationStatus: r.verificationStatus ?? 'not_started',
      accountStatus: r.accountStatus,
      totalProducts: Number(r.totalProducts),
      activeProducts: Number(r.activeProducts),
      averageRating: Number(r.averageRating ?? 0),
      lastPostedAt: r.lastPostedAt ? new Date(r.lastPostedAt) : null,
      joinedAt: new Date(r.joinedAt),
    };
  }
}
