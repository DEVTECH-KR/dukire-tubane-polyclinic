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

import { NewsService } from './news.service';
import { NewsArticle } from './entities/news-article.entity';
import { Announcement } from './entities/announcement.entity';
import { NewsFilterDto, AnnouncementFilterDto } from './dto';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { PermissionsGuard } from '@common/guards/permissions.guard';
import { Public } from '@common/decorators/public.decorator';
import { Permissions } from '@common/decorators/permissions.decorator';
import { Permission, NewsCategory } from '@shared/enums';
import { PaginationDto, PaginatedResult } from '@shared/dto/pagination.dto';

@ApiTags('News')
@Controller('news')
export class NewsController {
  constructor(private readonly service: NewsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all published articles (public)' })
  async findAllPublic(
    @Query() filters: NewsFilterDto,
  ): Promise<PaginatedResult<NewsArticle>> {
    return this.service.findPublished(filters, {
      category: filters.category,
      tag: filters.tag,
      search: filters.search,
    });
  }

  @Get('featured')
  @Public()
  @ApiOperation({ summary: 'Get featured articles' })
  async findFeatured(@Query('limit') limit?: number): Promise<NewsArticle[]> {
    return this.service.findFeatured(limit || 4);
  }

  @Get('latest')
  @Public()
  @ApiOperation({ summary: 'Get latest articles' })
  async findLatest(@Query('limit') limit?: number): Promise<NewsArticle[]> {
    return this.service.findLatest(limit || 6);
  }

  @Get('category/:category')
  @Public()
  @ApiOperation({ summary: 'Get articles by category' })
  async findByCategory(
    @Param('category') category: NewsCategory,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResult<NewsArticle>> {
    return this.service.findByCategory(category, pagination);
  }

  @Get('categories/counts')
  @Public()
  @ApiOperation({ summary: 'Get category counts' })
  async getCategoryCounts() {
    return this.service.getCategoryCounts();
  }

  @Get('tags')
  @Public()
  @ApiOperation({ summary: 'Get all tags' })
  async getAllTags(): Promise<string[]> {
    return this.service.getAllTags();
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get article by slug' })
  async findBySlug(@Param('slug') slug: string): Promise<NewsArticle> {
    return this.service.findBySlug(slug);
  }

  @Get(':id/related')
  @Public()
  @ApiOperation({ summary: 'Get related articles' })
  async findRelated(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit') limit?: number,
  ): Promise<NewsArticle[]> {
    return this.service.findRelated(id, limit || 4);
  }
}

@ApiTags('News')
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly service: NewsService) {}

  @Get('active')
  @Public()
  @ApiOperation({ summary: 'Get active announcements' })
  async getActive(): Promise<Announcement[]> {
    return this.service.getActiveAnnouncements();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get announcement by ID' })
  async getById(@Param('id', ParseUUIDPipe) id: string): Promise<Announcement> {
    return this.service.findAnnouncementById(id);
  }
}

@ApiTags('News')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/news')
export class AdminNewsController {
  constructor(private readonly service: NewsService) {}

  // IMPORTANT: Static routes must come BEFORE dynamic routes (like :id)
  
  @Get('stats')
  @Permissions(Permission.NEWS_VIEW)
  @ApiOperation({ summary: 'Get news statistics (admin)' })
  async getAdminStats() {
    return this.service.getAdminStats();
  }

  @Get()
  @Permissions(Permission.NEWS_VIEW)
  @ApiOperation({ summary: 'Get all articles (admin)' })
  async findAll(@Query() filters: NewsFilterDto): Promise<PaginatedResult<NewsArticle>> {
    return this.service.findAllWithFilters(filters);
  }

  @Get(':id')
  @Permissions(Permission.NEWS_VIEW)
  @ApiOperation({ summary: 'Get article by ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<NewsArticle> {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(Permission.NEWS_CREATE)
  @ApiOperation({ summary: 'Create article' })
  async create(@Body() data: Partial<NewsArticle>): Promise<NewsArticle> {
    return this.service.create(data);
  }

  @Put(':id')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Update article' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<NewsArticle>,
  ): Promise<NewsArticle> {
    return this.service.update(id, data);
  }

  @Post(':id/publish')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Publish article' })
  async publish(@Param('id', ParseUUIDPipe) id: string): Promise<NewsArticle> {
    return this.service.publish(id);
  }

  @Post(':id/unpublish')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Unpublish article' })
  async unpublish(@Param('id', ParseUUIDPipe) id: string): Promise<NewsArticle> {
    return this.service.unpublish(id);
  }

  @Post(':id/archive')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Archive article' })
  async archive(@Param('id', ParseUUIDPipe) id: string): Promise<NewsArticle> {
    return this.service.archive(id);
  }

  @Post(':id/toggle-featured')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Toggle featured status' })
  async toggleFeatured(@Param('id', ParseUUIDPipe) id: string): Promise<NewsArticle> {
    return this.service.toggleFeatured(id);
  }

  @Delete(':id')
  @Permissions(Permission.NEWS_DELETE)
  @ApiOperation({ summary: 'Delete article' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.service.delete(id);
    return { message: 'Article supprimé avec succès' };
  }
}

@ApiTags('News')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/announcements')
export class AdminAnnouncementsController {
  constructor(private readonly service: NewsService) {}

  // IMPORTANT: Static routes must come BEFORE dynamic routes (like :id)

  @Get('stats')
  @Permissions(Permission.NEWS_VIEW)
  @ApiOperation({ summary: 'Get announcement statistics (admin)' })
  async getStats() {
    return this.service.getAnnouncementStats();
  }

  @Get()
  @Permissions(Permission.NEWS_VIEW)
  @ApiOperation({ summary: 'Get all announcements (admin)' })
  async findAll(@Query() filters: AnnouncementFilterDto): Promise<PaginatedResult<Announcement>> {
    return this.service.findAllAnnouncementsWithFilters(filters);
  }

  @Get(':id')
  @Permissions(Permission.NEWS_VIEW)
  @ApiOperation({ summary: 'Get announcement by ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<Announcement> {
    return this.service.findAnnouncementById(id);
  }

  @Post()
  @Permissions(Permission.NEWS_CREATE)
  @ApiOperation({ summary: 'Create announcement' })
  async create(@Body() data: Partial<Announcement>): Promise<Announcement> {
    return this.service.createAnnouncement(data);
  }

  @Put(':id')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Update announcement' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<Announcement>,
  ): Promise<Announcement> {
    return this.service.updateAnnouncement(id, data);
  }

  @Post(':id/toggle-active')
  @Permissions(Permission.NEWS_EDIT)
  @ApiOperation({ summary: 'Toggle announcement active status' })
  async toggleActive(@Param('id', ParseUUIDPipe) id: string): Promise<Announcement> {
    return this.service.toggleAnnouncementActive(id);
  }

  @Delete(':id')
  @Permissions(Permission.NEWS_DELETE)
  @ApiOperation({ summary: 'Delete announcement' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.service.deleteAnnouncement(id);
    return { message: 'Annonce supprimée avec succès' };
  }
}
