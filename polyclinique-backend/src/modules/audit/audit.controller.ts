import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { AuditService } from './audit.service';
import { AuditLog } from './entities/audit-log.entity';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { PermissionsGuard } from '@common/guards/permissions.guard';
import { Permissions } from '@common/decorators/permissions.decorator';
import { Permission, AuditAction } from '@shared/enums';
import { PaginationDto, PaginatedResult } from '@shared/dto/pagination.dto';

@ApiTags('Audit')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/audit-logs')
export class AuditController {
  constructor(private readonly service: AuditService) {}

  @Get()
  @Permissions(Permission.SYSTEM_VIEW)
  @ApiOperation({ summary: 'Get all audit logs' })
  async findAll(
    @Query() pagination: PaginationDto,
    @Query('action') action?: AuditAction,
    @Query('resource') resource?: string,
    @Query('userId') userId?: string,
    @Query('search') search?: string,
  ): Promise<PaginatedResult<AuditLog>> {
    return this.service.findAll(pagination, { action, resource, userId, search });
  }

  @Get('stats')
  @Permissions(Permission.SYSTEM_VIEW)
  @ApiOperation({ summary: 'Get audit statistics' })
  async getStats(@Query('days') daysBack?: number) {
    return this.service.getStats(daysBack || 30);
  }

  @Get('resource/:resource/:resourceId')
  @Permissions(Permission.SYSTEM_VIEW)
  @ApiOperation({ summary: 'Get logs for specific resource' })
  async findByResource(
    @Param('resource') resource: string,
    @Param('resourceId', ParseUUIDPipe) resourceId: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResult<AuditLog>> {
    return this.service.findByResource(resource, resourceId, pagination);
  }

  @Get('user/:userId')
  @Permissions(Permission.SYSTEM_VIEW)
  @ApiOperation({ summary: 'Get logs for specific user' })
  async findByUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResult<AuditLog>> {
    return this.service.findByUser(userId, pagination);
  }
}
