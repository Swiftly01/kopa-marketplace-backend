import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { In, MoreThan, Not, Repository } from 'typeorm';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';
import { UserStatus } from '../../common/enums/user-status.enum';
import { User } from '../../domain/users/entities/user.entity';
import { Notification } from '../../notification/entities/notification.entity';
import { NotificationChannel } from '../../notification/enums/notification-channel.enum';
import { NotificationStatus } from '../../notification/enums/notification-status.enum';
import { NotificationType } from '../../notification/enums/notification-type.enum';
import { NotificationService } from '../../notification/services/notification.service';
import { CampaignAudienceDto } from '../dtos/campaign-audience.dto';
import { CreateCampaignDto } from '../dtos/create-campaign.dto';
import { buildCampaignEmail } from '../templates/campaign-email.template';

// Leaves room under Brevo's 300 for OTPs and password resets
const DAILY_EMAIL_CAP = 250;
const PAGE_SIZE = 20;
const CHUNK = 100;

@Injectable()
export class CampaignService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
    private readonly cloudinary: CloudinaryService,
    private readonly notifier: NotificationService,
  ) {}

  // Host the image so emails and push can link to it
  async uploadImage(file: Express.Multer.File) {
    const result = await this.cloudinary.uploadFile(file.buffer, file.originalname, 'campaigns', ['campaign'], { resourceType: 'image' });
    return { imageUrl: result.secureUrl };
  }

  // One page of users, flagged if they already got this title
  async recipients(query: CampaignAudienceDto) {
    const page = query.page ?? 1;
    const qb = this.activeUsers(query.role)
      .select(['user.id', 'user.firstName', 'user.lastName', 'user.email', 'user.role'])
      .orderBy('user.id', 'ASC')
      .skip((page - 1) * PAGE_SIZE)
      .take(PAGE_SIZE);
    if (query.search) {
      qb.andWhere('(user.email ILIKE :q OR user.firstName ILIKE :q OR user.lastName ILIKE :q)', { q: `%${query.search}%` });
    }
    const [users, total] = await qb.getManyAndCount();
    const sent = await this.sentIds(query.title, query.channel as NotificationChannel);
    return {
      users: users.map((u) => ({ id: u.id, name: `${u.firstName} ${u.lastName}`, email: u.email, role: u.role, sent: sent.has(u.id) })),
      total,
      pageSize: PAGE_SIZE,
      sentCount: sent.size,
      emailsLeft: await this.emailsLeft(),
    };
  }

  // Send to chosen or all users, skipping those already reached
  async send(dto: CreateCampaignDto, adminId: string) {
    const byEmail = dto.channels.includes(NotificationChannel.EMAIL);
    let ids = [adminId];
    if (!dto.testOnly) {
      const sent = await this.sentIds(dto.title, byEmail ? NotificationChannel.EMAIL : NotificationChannel.PUSH);
      const qb = this.activeUsers(dto.roleFilter).select(['user.id']).orderBy('user.id', 'ASC');
      if (dto.userIds?.length) qb.andWhere('user.id IN (:...userIds)', { userIds: dto.userIds });
      ids = (await qb.getMany()).map((u) => u.id).filter((id) => !sent.has(id));
    }
    if (byEmail) {
      const left = await this.emailsLeft();
      if (!left) throw new BadRequestException('Daily email limit reached. Try again tomorrow.');
      ids = ids.slice(0, left);
    }
    const key = randomUUID();
    for (let i = 0; i < ids.length; i += CHUNK) {
      await this.notifier.sendBulk(
        ids.slice(i, i + CHUNK).map((userId) => ({
          userId,
          type: NotificationType.PROMOTION_ALERT,
          title: dto.title,
          body: dto.message,
          html: buildCampaignEmail(dto),
          data: { mainImageUrl: dto.imageUrl, productUrl: dto.linkUrl },
          channels: dto.channels,
          idempotencyKey: `broadcast_${key}_${userId}`,
        })),
      );
    }
    return { totalQueued: ids.length };
  }

  private activeUsers(role?: string) {
    const qb = this.users.createQueryBuilder('user').where('user.status = :status', { status: UserStatus.Active });
    if (role) qb.andWhere('user.role = :role', { role });
    return qb;
  }

  // Failed deliveries are not counted, so they can be retried
  private async sentIds(title?: string, channel = NotificationChannel.EMAIL) {
    if (!title) return new Set<string>();
    const rows = await this.notifications.find({
      select: { userId: true },
      where: { title, channel, type: NotificationType.PROMOTION_ALERT, status: Not(In([NotificationStatus.FAILED])) },
      withDeleted: true,
    });
    return new Set(rows.map((r) => r.userId));
  }

  // Rolling 24 hour allowance
  private async emailsLeft() {
    const used = await this.notifications.count({
      where: { channel: NotificationChannel.EMAIL, status: Not(In([NotificationStatus.FAILED])), createdAt: MoreThan(new Date(Date.now() - 86_400_000)) },
      withDeleted: true,
    });
    return Math.max(0, DAILY_EMAIL_CAP - used);
  }
}
