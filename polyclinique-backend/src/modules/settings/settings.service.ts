import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Settings } from './entities/settings.entity';
import { UpdateSettingsDto } from './dto';
import { RedisService } from '@shared/redis/redis.service';

const SETTINGS_CACHE_KEY = 'platform:settings';
const SETTINGS_CACHE_TTL = 3600; // 1 hour

@Injectable()
export class SettingsService {
  private defaultSettings: Partial<Settings> = {
    general: {
      clinicName: 'Polyclinique Dukire Tubane',
      clinicNameFr: 'Polyclinique Dukire Tubane',
      tagline: 'Your health, our priority',
      taglineFr: 'Votre santé, notre priorité',
      logo: '/images/logo.png',
      favicon: '/favicon.ico',
      primaryColor: '#0d5c63',
      secondaryColor: '#00a99d',
    },
    contact: {
      address: 'Avenue de la Révolution, Bujumbura, Burundi',
      addressFr: 'Avenue de la Révolution, Bujumbura, Burundi',
      phone: '+257 22 XX XX XX',
      emergencyPhone: '+257 22 XX XX XX',
      email: 'contact@dukiretubane.bi',
      mapUrl: '',
      coordinates: { lat: -3.3761, lng: 29.3599 },
    },
    workingHours: {
      weekdays: '8h00 - 20h00',
      saturday: '8h00 - 16h00',
      sunday: 'Urgences uniquement',
      emergencyHours: '24h/24',
    },
    social: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      youtube: '',
      whatsapp: '',
    },
    features: {
      appointmentsEnabled: true,
      chatEnabled: false,
      newsletterEnabled: true,
      testimonialSubmissionEnabled: false,
    },
  };

  constructor(
    @InjectRepository(Settings)
    private readonly repository: Repository<Settings>,
    private readonly redisService: RedisService,
  ) {}

  /**
   * Get current settings (with caching)
   */
  async getSettings(): Promise<Settings> {
    // Try cache first
    const cached = await this.redisService.getJson<Settings>(SETTINGS_CACHE_KEY);
    if (cached) {
      return cached;
    }

    // Get from database or create default
    let settings = await this.repository.findOne({ where: { id: 'main' } });

    if (!settings) {
      settings = this.repository.create({
        id: 'main',
        ...this.defaultSettings,
      } as Settings);
      settings = await this.repository.save(settings);
    }

    // Cache the settings
    await this.redisService.setJson(SETTINGS_CACHE_KEY, settings, SETTINGS_CACHE_TTL);

    return settings;
  }

  /**
   * Update settings
   */
  async updateSettings(data: UpdateSettingsDto): Promise<Settings> {
    let settings = await this.repository.findOne({ where: { id: 'main' } });

    if (!settings) {
      settings = this.repository.create({
        id: 'main',
        ...this.defaultSettings,
      } as Settings);
    }

    // Deep merge the settings - handle nested objects carefully
    if (data.general) {
      settings.general = { ...settings.general, ...data.general };
    }
    if (data.contact) {
      // Handle coordinates separately to preserve existing values
      const { coordinates, ...contactRest } = data.contact;
      settings.contact = { ...settings.contact, ...contactRest };
      if (coordinates) {
        settings.contact.coordinates = {
          lat: coordinates.lat ?? settings.contact.coordinates?.lat ?? 0,
          lng: coordinates.lng ?? settings.contact.coordinates?.lng ?? 0,
        };
      }
    }
    if (data.workingHours) {
      settings.workingHours = { ...settings.workingHours, ...data.workingHours };
    }
    if (data.social) {
      settings.social = { ...settings.social, ...data.social };
    }
    if (data.seo) {
      settings.seo = { ...settings.seo, ...data.seo };
    }
    if (data.features) {
      settings.features = { ...settings.features, ...data.features };
    }

    settings.updatedAt = new Date();
    const saved = await this.repository.save(settings);

    // Invalidate cache
    await this.redisService.del(SETTINGS_CACHE_KEY);

    return saved;
  }

  /**
   * Get public settings (subset for frontend)
   */
  async getPublicSettings() {
    const settings = await this.getSettings();

    return {
      clinicName: settings.general.clinicName,
      clinicNameFr: settings.general.clinicNameFr,
      tagline: settings.general.tagline,
      taglineFr: settings.general.taglineFr,
      logo: settings.general.logo,
      favicon: settings.general.favicon,
      primaryColor: settings.general.primaryColor,
      secondaryColor: settings.general.secondaryColor,
      contact: settings.contact,
      workingHours: settings.workingHours,
      social: settings.social,
      features: settings.features,
    };
  }
}
