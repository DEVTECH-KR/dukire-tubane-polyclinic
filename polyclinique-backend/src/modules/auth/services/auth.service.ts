import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { AppExceptions } from '@common/exceptions';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

import { User, RefreshToken, PasswordResetToken } from '../entities';
import { LoginDto, LoginResponseDto, Pending2FAResponseDto } from '../dto';
import { RedisService } from '@shared/redis/redis.service';
import { MailService } from '@shared/mail/mail.service';
import { generateSecureToken, hashToken, encrypt, decrypt } from '@common/utils/crypto.util';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly accessTokenExpiry: string;
  private readonly refreshTokenExpiry: string;
  private readonly twoFactorAppName: string;
  private readonly encryptionKey: string;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(PasswordResetToken)
    private readonly passwordResetRepository: Repository<PasswordResetToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly mailService: MailService,
  ) {
    this.accessTokenExpiry = this.configService.get<string>('jwt.accessExpiry', '15m');
    this.refreshTokenExpiry = this.configService.get<string>('jwt.refreshExpiry', '7d');
    this.twoFactorAppName = this.configService.get<string>('TWO_FACTOR_APP_NAME', 'Polyclinique');
    this.encryptionKey = this.configService.get<string>('app.encryptionKey', 'default-encryption-key-32chars!');
  }

  /**
   * Validate user credentials
   */
  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user || !user.isActive) {
      return null;
    }

    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  /**
   * Login user
   */
  async login(
    loginDto: LoginDto,
    userAgent?: string,
    ipAddress?: string,
  ): Promise<LoginResponseDto | Pending2FAResponseDto> {
    const { email, password, rememberMe = false } = loginDto;

    // Check rate limiting and get remaining attempts
    const { remainingAttempts } = await this.checkLoginRateLimit(email, ipAddress);

    const user = await this.validateUser(email, password);

    if (!user) {
      // Increment failed attempts
      const newRemainingAttempts = await this.incrementLoginAttempts(email, ipAddress);
      throw AppExceptions.invalidCredentials(newRemainingAttempts);
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      const pendingToken = this.createPendingToken(user.id);
      await this.redisService.set(
        `pending_2fa:${pendingToken}`,
        JSON.stringify({ userId: user.id, userAgent, ipAddress, rememberMe }),
        300, // 5 minutes
      );

      return {
        requiresTwoFactor: true,
        pendingToken,
      };
    }

    // Generate tokens and complete login
    return this.completeLogin(user, userAgent, ipAddress, rememberMe);
  }

  /**
   * Complete login after 2FA verification
   */
  async completeLogin(
    user: User,
    userAgent?: string,
    ipAddress?: string,
    rememberMe: boolean = false,
  ): Promise<LoginResponseDto> {
    // Update last login
    user.lastLogin = new Date();
    await this.userRepository.save(user);

    // Clear failed login attempts
    await this.clearLoginAttempts(user.email, ipAddress);

    // Generate tokens - longer expiry if rememberMe is true
    const accessToken = this.createAccessToken(user);
    const refreshToken = await this.createRefreshToken(user, userAgent, ipAddress, rememberMe);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        role: user.role,
        permissions: user.permissions,
      },
    };
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    const tokenHash = hashToken(refreshToken);
    
    const storedToken = await this.refreshTokenRepository.findOne({
      where: { token: tokenHash },
      relations: ['user'],
    });

    if (!storedToken || !storedToken.isValid()) {
      throw AppExceptions.tokenExpired();
    }

    if (!storedToken.user.isActive) {
      throw AppExceptions.accountDisabled();
    }

    const accessToken = this.createAccessToken(storedToken.user);

    return { accessToken };
  }

  /**
   * Logout user
   */
  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await this.refreshTokenRepository.update(
        { token: tokenHash },
        { revoked: true, revokedAt: new Date() },
      );
    }

    // Optionally revoke all refresh tokens for this user
    // await this.refreshTokenRepository.update(
    //   { userId, revoked: false },
    //   { revoked: true, revokedAt: new Date() },
    // );
  }

  /**
   * Validate JWT token
   */
  async validateToken(token: string): Promise<{ valid: boolean; user?: User }> {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        return { valid: false };
      }

      return { valid: true, user };
    } catch {
      return { valid: false };
    }
  }

  // ==================== Two-Factor Authentication ====================

  /**
   * Generate 2FA secret and QR code
   */
  async generate2FASecret(user: User): Promise<{
    secret: string;
    qrCode: string;
    otpAuthUrl: string;
  }> {
    const secret = authenticator.generateSecret();
    const otpAuthUrl = authenticator.keyuri(
      user.email,
      this.twoFactorAppName,
      secret,
    );
    const qrCode = await QRCode.toDataURL(otpAuthUrl);

    // Temporarily store secret (encrypted) - user must verify before it's saved
    const encryptedSecret = encrypt(secret, this.encryptionKey);
    await this.redisService.set(
      `2fa_setup:${user.id}`,
      encryptedSecret,
      600, // 10 minutes
    );

    return { secret, qrCode, otpAuthUrl };
  }

  /**
   * Enable 2FA after verification
   */
  async enable2FA(
    user: User,
    code: string,
  ): Promise<{ message: string; backupCodes: string[] }> {
    // Get the temporary secret
    const encryptedSecret = await this.redisService.get(`2fa_setup:${user.id}`);
    if (!encryptedSecret) {
      throw AppExceptions.tokenExpired();
    }

    const secret = decrypt(encryptedSecret, this.encryptionKey);

    // Verify the code
    const isValid = authenticator.verify({ token: code, secret });
    if (!isValid) {
      throw AppExceptions.twoFactorInvalidCode();
    }

    // Generate backup codes
    const backupCodes = this.generateBackupCodes();

    // Save encrypted secret and backup codes
    user.twoFactorSecret = encrypt(secret, this.encryptionKey);
    user.backupCodes = backupCodes.map((c) => hashToken(c));
    user.twoFactorEnabled = true;
    await this.userRepository.save(user);

    // Clean up temporary secret
    await this.redisService.del(`2fa_setup:${user.id}`);

    // Send confirmation email
    await this.mailService.send2FAEnabled(user.email, user.firstName);

    return {
      message: 'Authentification à deux facteurs activée avec succès',
      backupCodes,
    };
  }

  /**
   * Verify 2FA code during login
   */
  async verify2FACode(pendingToken: string, code: string): Promise<LoginResponseDto> {
    const pendingData = await this.redisService.get(`pending_2fa:${pendingToken}`);
    if (!pendingData) {
      throw AppExceptions.tokenExpired();
    }

    const { userId, userAgent, ipAddress } = JSON.parse(pendingData);
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw AppExceptions.userNotFound(userId);
    }

    if (!user.twoFactorSecret) {
      throw AppExceptions.twoFactorNotEnabled();
    }

    const secret = decrypt(user.twoFactorSecret, this.encryptionKey);
    const isValid = authenticator.verify({ token: code, secret });

    if (!isValid) {
      throw AppExceptions.twoFactorInvalidCode();
    }

    // Clean up pending token
    await this.redisService.del(`pending_2fa:${pendingToken}`);

    return this.completeLogin(user, userAgent, ipAddress);
  }

  /**
   * Verify backup code during login
   */
  async verifyBackupCode(pendingToken: string, backupCode: string): Promise<LoginResponseDto> {
    const pendingData = await this.redisService.get(`pending_2fa:${pendingToken}`);
    if (!pendingData) {
      throw AppExceptions.tokenExpired();
    }

    const { userId, userAgent, ipAddress } = JSON.parse(pendingData);
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw AppExceptions.userNotFound(userId);
    }

    // Find and validate backup code
    const codeHash = hashToken(backupCode.toUpperCase());
    const codeIndex = user.backupCodes.findIndex((c) => c === codeHash);

    if (codeIndex === -1) {
      throw AppExceptions.twoFactorInvalidCode();
    }

    // Remove used backup code
    user.backupCodes.splice(codeIndex, 1);
    await this.userRepository.save(user);

    // Clean up pending token
    await this.redisService.del(`pending_2fa:${pendingToken}`);

    return this.completeLogin(user, userAgent, ipAddress);
  }

  /**
   * Disable 2FA
   */
  async disable2FA(user: User, password: string): Promise<void> {
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      throw AppExceptions.invalidPassword();
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = null;
    user.backupCodes = [];
    await this.userRepository.save(user);
  }

  // ==================== Password Reset ====================

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
    });

    // Don't reveal if email exists
    if (!user) {
      this.logger.log(`Password reset requested for non-existent email: ${email}`);
      return;
    }

    // Check rate limiting - max 3 requests per 15 minutes
    const recentRequests = await this.passwordResetRepository.count({
      where: {
        userId: user.id,
        createdAt: MoreThan(new Date(Date.now() - 900000)), // Last 15 minutes
      },
    });

    if (recentRequests >= 3) {
      this.logger.warn(`Too many password reset requests for: ${email}`);
      // Throw a specific exception so frontend can display appropriate message
      throw AppExceptions.tooManyPasswordResetRequests(15);
    }

    // Generate token
    const token = generateSecureToken();
    const tokenHash = hashToken(token);

    // Token expiry: 5 minutes for security
    const TOKEN_EXPIRY_MINUTES = 5;
    const resetToken = this.passwordResetRepository.create({
      userId: user.id,
      token: tokenHash,
      expiresAt: new Date(Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000),
    });
    await this.passwordResetRepository.save(resetToken);

    // Send email
    await this.mailService.sendPasswordReset(user.email, token, user.firstName);
  }

  /**
   * Verify password reset token
   */
  async verifyResetToken(token: string): Promise<{ valid: boolean; email?: string }> {
    const tokenHash = hashToken(token);
    const resetToken = await this.passwordResetRepository.findOne({
      where: { token: tokenHash },
      relations: ['user'],
    });

    if (!resetToken || !resetToken.isValid()) {
      return { valid: false };
    }

    return { valid: true, email: resetToken.user.email };
  }

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokenHash = hashToken(token);
    const resetToken = await this.passwordResetRepository.findOne({
      where: { token: tokenHash },
      relations: ['user'],
    });

    if (!resetToken || !resetToken.isValid()) {
      throw AppExceptions.passwordResetExpired();
    }

    // Hash password explicitly (don't rely on entity hooks for fetched entities)
    const bcrypt = await import('bcrypt');
    const passwordHash = await bcrypt.hash(newPassword, 12);
    
    // Update password directly with hash
    resetToken.user.passwordHash = passwordHash;
    resetToken.user.passwordChangedAt = new Date();
    await this.userRepository.save(resetToken.user);

    this.logger.log(`Password reset successful for user: ${resetToken.user.email}`);

    // Mark token as used
    resetToken.used = true;
    resetToken.usedAt = new Date();
    await this.passwordResetRepository.save(resetToken);

    // Revoke all refresh tokens for security
    await this.refreshTokenRepository.update(
      { userId: resetToken.user.id, revoked: false },
      { revoked: true, revokedAt: new Date() },
    );
    
    // Clear any login rate limiting for this user
    const emailKey = `login_attempts:email:${resetToken.user.email.toLowerCase()}`;
    await this.redisService.del(emailKey);
  }

  // ==================== Helper Methods ====================

  private createAccessToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload, {
      expiresIn: this.accessTokenExpiry,
    });
  }

  private async createRefreshToken(
    user: User,
    userAgent?: string,
    ipAddress?: string,
    rememberMe: boolean = false,
  ): Promise<string> {
    const token = uuidv4();
    const tokenHash = hashToken(token);

    // Calculate expiry based on rememberMe option
    // rememberMe: 30 days, otherwise: 1 day (session-like)
    const expiresAt = new Date();
    if (rememberMe) {
      expiresAt.setDate(expiresAt.getDate() + 30); // 30 days for "remember me"
    } else {
      expiresAt.setDate(expiresAt.getDate() + 1); // 1 day for regular session
    }

    const refreshToken = this.refreshTokenRepository.create({
      userId: user.id,
      token: tokenHash,
      expiresAt,
      userAgent,
      ipAddress,
    });

    await this.refreshTokenRepository.save(refreshToken);

    return token;
  }

  private createPendingToken(userId: string): string {
    return `${userId}:${generateSecureToken(16)}`;
  }

  private generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const part3 = Math.random().toString(36).substring(2, 6).toUpperCase();
      codes.push(`${part1}-${part2}-${part3}`);
    }
    return codes;
  }

  // ==================== Rate Limiting ====================

  private readonly MAX_EMAIL_ATTEMPTS = 5;
  private readonly MAX_IP_ATTEMPTS = 10;
  private readonly LOCKOUT_DURATION = 900; // 15 minutes in seconds

  private async checkLoginRateLimit(email: string, ipAddress?: string): Promise<{ remainingAttempts: number }> {
    const emailKey = `login_attempts:email:${email.toLowerCase()}`;
    const ipKey = ipAddress ? `login_attempts:ip:${ipAddress}` : null;

    const emailAttempts = parseInt(await this.redisService.get(emailKey) || '0');
    const ipAttempts = ipKey ? parseInt(await this.redisService.get(ipKey) || '0') : 0;

    if (emailAttempts >= this.MAX_EMAIL_ATTEMPTS || ipAttempts >= this.MAX_IP_ATTEMPTS) {
      const ttl = await this.redisService.ttl(emailKey);
      const lockoutMinutes = Math.ceil(ttl / 60);
      throw AppExceptions.accountLocked(lockoutMinutes);
    }

    const remainingAttempts = this.MAX_EMAIL_ATTEMPTS - emailAttempts;
    return { remainingAttempts };
  }

  private async incrementLoginAttempts(email: string, ipAddress?: string): Promise<number> {
    const emailKey = `login_attempts:email:${email.toLowerCase()}`;
    const newCount = await this.redisService.incrWithExpiry(emailKey, this.LOCKOUT_DURATION);

    if (ipAddress) {
      const ipKey = `login_attempts:ip:${ipAddress}`;
      await this.redisService.incrWithExpiry(ipKey, this.LOCKOUT_DURATION);
    }

    // Return remaining attempts after this failed attempt
    const remainingAttempts = Math.max(0, this.MAX_EMAIL_ATTEMPTS - newCount);
    return remainingAttempts;
  }

  private async clearLoginAttempts(email: string, ipAddress?: string): Promise<void> {
    await this.redisService.del(`login_attempts:email:${email.toLowerCase()}`);
    if (ipAddress) {
      await this.redisService.del(`login_attempts:ip:${ipAddress}`);
    }
  }
}
