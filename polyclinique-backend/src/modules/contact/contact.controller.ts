import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { ContactService } from './contact.service';
import { ContactMessage } from './entities/contact-message.entity';
import { NewsletterSubscriber } from './entities/newsletter-subscriber.entity';
import { AdminMessageFilterDto, AdminSubscriberFilterDto, SubmitContactMessageDto } from './dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { PermissionsGuard } from '@common/guards/permissions.guard';
import { Public } from '@common/decorators/public.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { PaginatedResult } from '@shared/dto/pagination.dto';
import { User } from '@modules/auth/entities/user.entity';

@ApiTags('Contact')
@Controller('contact')
export class ContactController {
  constructor(private readonly service: ContactService) {}

  @Get('info')
  @Public()
  @ApiOperation({ summary: 'Get clinic contact info' })
  async getContactInfo() {
    // This would come from settings in production
    return {
      address: 'Avenue de la Révolution, Bujumbura, Burundi',
      phone: '+257 22 XX XX XX',
      email: 'contact@dukiretubane.bi',
      hours: {
        weekdays: '8h00 - 20h00',
        saturday: '8h00 - 16h00',
        sunday: 'Urgences uniquement',
      },
    };
  }

  @Post('submit')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 3600000 } }) // 5 per hour
  @ApiOperation({ summary: 'Submit contact form (public)' })
  async submitMessage(@Body() data: SubmitContactMessageDto): Promise<ContactMessage> {
    return this.service.submitMessage(data as Partial<ContactMessage>);
  }

  @Post('newsletter/subscribe')
  @Public()
  @Throttle({ default: { limit: 3, ttl: 3600000 } })
  @ApiOperation({ summary: 'Subscribe to newsletter (public)' })
  async subscribe(
    @Body('email') email: string,
    @Body('name') name?: string,
  ): Promise<{ message: string }> {
    await this.service.subscribe(email, name);
    return { message: 'Inscription réussie! Merci de votre intérêt.' };
  }

  @Post('newsletter/unsubscribe')
  @Public()
  @ApiOperation({ summary: 'Unsubscribe from newsletter (public)' })
  async unsubscribe(@Body('email') email: string): Promise<{ message: string }> {
    await this.service.unsubscribe(email);
    return { message: 'Vous avez été désinscrit avec succès.' };
  }

  @Get('newsletter/unsubscribe/:token')
  @Public()
  @ApiOperation({ summary: 'Get subscriber info by unsubscribe token' })
  async getSubscriberByToken(@Param('token') token: string) {
    return this.service.getSubscriberByToken(token);
  }

  @Post('newsletter/unsubscribe/:token')
  @Public()
  @ApiOperation({ summary: 'Unsubscribe by token (from email link)' })
  async unsubscribeByToken(@Param('token') token: string): Promise<{ message: string; email: string }> {
    const result = await this.service.unsubscribeByToken(token);
    return { message: 'Vous avez été désinscrit avec succès.', email: result.email };
  }
}

@ApiTags('Contact')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/messages')
export class AdminMessagesController {
  constructor(private readonly service: ContactService) {}

  @Get()
  @ApiOperation({ summary: 'Get all contact messages (admin)' })
  async findAll(
    @Query() filters: AdminMessageFilterDto,
  ): Promise<PaginatedResult<ContactMessage>> {
    return this.service.findAllMessages(filters, {
      status: filters.status,
      type: filters.type,
      search: filters.search,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get message statistics' })
  async getStats() {
    return this.service.getMessageStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get message by ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<ContactMessage> {
    const message = await this.service.findMessageById(id);
    // Mark as read when viewed
    return this.service.markAsRead(id);
  }

  @Put(':id/reply')
  @ApiOperation({ summary: 'Reply to message' })
  async reply(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reply') reply: string,
    @CurrentUser() user: User,
  ): Promise<ContactMessage> {
    return this.service.replyToMessage(id, reply, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete message' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.service.deleteMessage(id);
    return { message: 'Message supprimé avec succès' };
  }

  @Post('delete-multiple')
  @ApiOperation({ summary: 'Delete multiple messages' })
  async deleteMultiple(@Body('ids') ids: string[]): Promise<{ deleted: number }> {
    return this.service.deleteMultipleMessages(ids);
  }
}

@ApiTags('Contact')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/newsletter')
export class AdminNewsletterController {
  constructor(private readonly service: ContactService) {}

  @Get()
  @ApiOperation({ summary: 'Get all subscribers (admin)' })
  async findAll(
    @Query() filters: AdminSubscriberFilterDto,
  ): Promise<PaginatedResult<NewsletterSubscriber>> {
    return this.service.findAllSubscribers(filters, filters.status, filters.search);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get subscriber statistics' })
  async getStats() {
    return this.service.getSubscriberStats();
  }

  @Post()
  @ApiOperation({ summary: 'Add subscriber manually' })
  async addSubscriber(
    @Body('email') email: string,
    @Body('name') name?: string,
  ): Promise<NewsletterSubscriber> {
    return this.service.addSubscriber(email, name);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete subscriber' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.service.deleteSubscriber(id);
    return { message: 'Abonné supprimé avec succès' };
  }
}

// ==================== Campaign Controller ====================

import { NewsletterCampaignService, CreateCampaignDto, UpdateCampaignDto } from './newsletter-campaign.service';
import { NewsletterCampaign } from './entities/newsletter-campaign.entity';
import { AdminCampaignFilterDto, SendCampaignDto } from './dto';

@ApiTags('Newsletter Campaigns')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/campaigns')
export class AdminCampaignController {
  constructor(private readonly campaignService: NewsletterCampaignService) {}

  @Get()
  @ApiOperation({ summary: 'Get all campaigns' })
  async findAll(
    @Query() filters: AdminCampaignFilterDto,
  ): Promise<PaginatedResult<NewsletterCampaign>> {
    return this.campaignService.findAll(filters, filters.status);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get campaign statistics' })
  async getStats() {
    return this.campaignService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign by ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<NewsletterCampaign> {
    return this.campaignService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new campaign' })
  async create(
    @Body() data: CreateCampaignDto,
    @CurrentUser() user: User,
  ): Promise<NewsletterCampaign> {
    return this.campaignService.create(data, user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a campaign' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: UpdateCampaignDto,
  ): Promise<NewsletterCampaign> {
    return this.campaignService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a campaign' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.campaignService.delete(id);
    return { message: 'Campagne supprimée avec succès' };
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a campaign' })
  async duplicate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<NewsletterCampaign> {
    return this.campaignService.duplicate(id, user.id);
  }

  @Post(':id/send')
  @ApiOperation({ summary: 'Send a campaign to subscribers' })
  async send(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: SendCampaignDto,
    @CurrentUser() user: User,
  ): Promise<NewsletterCampaign> {
    return this.campaignService.send(id, user.id, data);
  }

  @Get(':id/recipients')
  @ApiOperation({ summary: 'Get available recipients for a campaign' })
  async getRecipients(@Param('id', ParseUUIDPipe) id: string) {
    return this.campaignService.getAvailableRecipients(id);
  }

  @Post(':id/test')
  @ApiOperation({ summary: 'Send a test email' })
  async sendTest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('email') email: string,
  ): Promise<{ success: boolean }> {
    return this.campaignService.sendTest(id, email);
  }
}
