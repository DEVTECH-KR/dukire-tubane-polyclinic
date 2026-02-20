import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

import { SettingsService } from './settings.service';
import { Settings } from './entities/settings.entity';
import { UpdateSettingsDto } from './dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { PermissionsGuard } from '@common/guards/permissions.guard';
import { Public } from '@common/decorators/public.decorator';
import { Permissions } from '@common/decorators/permissions.decorator';
import { Permission } from '@shared/enums';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get public settings' })
  async getPublicSettings() {
    return this.service.getPublicSettings();
  }
}

@ApiTags('Settings')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/settings')
export class AdminSettingsController {
  constructor(private readonly service: SettingsService) {}

  @Get()
  @Permissions(Permission.SETTINGS_VIEW)
  @ApiOperation({ summary: 'Get all settings (admin)' })
  async getSettings(): Promise<Settings> {
    return this.service.getSettings();
  }

  @Put()
  @Permissions(Permission.SETTINGS_EDIT)
  @ApiOperation({ summary: 'Update settings' })
  @ApiResponse({ status: 200, description: 'Settings updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  async updateSettings(@Body() data: UpdateSettingsDto): Promise<Settings> {
    return this.service.updateSettings(data);
  }
}
