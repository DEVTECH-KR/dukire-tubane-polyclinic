import { IsOptional, IsString, IsEnum, IsArray, IsUUID, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '@shared/dto/pagination.dto';
import { ContactMessageStatus, ContactMessageType, SubscriberStatus } from '@shared/enums';
import { CampaignStatus } from '../entities/newsletter-campaign.entity';
import { Transform, Type } from 'class-transformer';

/**
 * DTO for filtering admin messages
 */
export class AdminMessageFilterDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Filter by status', enum: ContactMessageStatus })
  @IsOptional()
  @IsEnum(ContactMessageStatus)
  status?: ContactMessageStatus;

  @ApiPropertyOptional({ description: 'Filter by type (general or quotation)', enum: ContactMessageType })
  @IsOptional()
  @IsEnum(ContactMessageType)
  type?: ContactMessageType;

  @ApiPropertyOptional({ description: 'Search in name, email, subject, message' })
  @IsOptional()
  @IsString()
  search?: string;
}

/**
 * DTO for filtering newsletter subscribers
 */
export class AdminSubscriberFilterDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Filter by status', enum: SubscriberStatus })
  @IsOptional()
  @IsEnum(SubscriberStatus)
  status?: SubscriberStatus;

  @ApiPropertyOptional({ description: 'Search in email or name' })
  @IsOptional()
  @IsString()
  search?: string;
}

/**
 * DTO for submitting a contact message
 */
export class SubmitContactMessageDto {
  @ApiPropertyOptional({ description: 'Sender name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Sender email' })
  @IsString()
  email: string;

  @ApiPropertyOptional({ description: 'Sender phone' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Message subject' })
  @IsString()
  subject: string;

  @ApiPropertyOptional({ description: 'Message content' })
  @IsString()
  message: string;

  @ApiPropertyOptional({ description: 'Message type (general or quotation)', enum: ContactMessageType })
  @IsOptional()
  @IsEnum(ContactMessageType)
  type?: ContactMessageType;
}

/**
 * DTO for filtering campaigns
 */
export class AdminCampaignFilterDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Filter by status', enum: CampaignStatus })
  @IsOptional()
  @IsEnum(CampaignStatus)
  status?: CampaignStatus;
}

/**
 * DTO for sending a campaign
 */
export class SendCampaignDto {
  @ApiPropertyOptional({ description: 'Send to all active subscribers' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  sendToAll?: boolean;

  @ApiPropertyOptional({ description: 'Specific subscriber IDs to send to' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  @Type(() => String)
  subscriberIds?: string[];
}
