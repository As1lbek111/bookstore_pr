import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { Response } from "express";
import { UsersService } from "../users/users.service";
import { CreateUserDto } from "../users/dto/create-user.dto";
import { LoginDto } from "../users/dto/login.dto";
import { AdminService } from "../admin/admin.service";
import { CreateAdminDto } from "../admin/dto/create-admin.dto";
import { Admin } from "../admin/entities/admin.entity";
import { MailerService } from "../common/mailer.service";
import { randomBytes } from "crypto";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly adminsService: AdminService,
    private readonly jwtService: JwtService,
    private readonly mailer: MailerService
  ) {}

  private async generateTokens(payload: any) {
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: Number(process.env.JWT_ACCESS_EXPIRES_IN) || "15m",
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: Number(process.env.JWT_REFRESH_EXPIRES_IN) || "7d",
    });

    return { accessToken, refreshToken };
  }

  async verifyEmail(token: string) {
    if (!token) throw new BadRequestException("Token required");
    const user = await this.usersService.findByVerificationToken(token);
    if (!user) throw new BadRequestException("Invalid or expired token");
    if (user.email_verification_expires && new Date(user.email_verification_expires).getTime() < Date.now()) {
      throw new BadRequestException("Token expired");
    }
    await this.usersService.update(user.id, {
      is_email_verified: true,
      email_verification_token: null,
      email_verification_expires: null,
    });
    return { message: "Email verified" };
  }

  async resendVerification(email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new BadRequestException("User not found");
    if (user.is_email_verified) return { message: "Email already verified" };
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.usersService.update(user.id, {
      email_verification_token: token,
      email_verification_expires: expires,
    });
    const verifyUrl = `${process.env.CLIENT_URL?.replace(/\/$/, "") || "http://localhost:3000"}/verify-email?token=${token}`;
    const html = `<p>Please verify your email by clicking the link below:</p><p><a href="${verifyUrl}">Verify Email</a></p>`;
    await this.mailer.sendMail(user.email, "Verify your email", html);
    return { message: "Verification email sent" };
  }

  async registerUser(dto: CreateUserDto) {
    const candidate = await this.usersService.findByEmail(dto.email);
    if (candidate) throw new ConflictException("User already exists");

    const user = await this.usersService.create(dto);
    const token = randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.usersService.update(user.id, {
      email_verification_token: token,
      email_verification_expires: expires,
      is_email_verified: false,
    });

    const verifyUrl = `${process.env.CLIENT_URL?.replace(/\/$/, "") || "http://localhost:3000"}/verify-email?token=${token}`;
    const html = `<p>Welcome to Bookstore!</p><p>Please verify your email by clicking the link below:</p><p><a href="${verifyUrl}">Verify Email</a></p><p>This link expires in 24 hours.</p>`;
    await this.mailer.sendMail(dto.email, "Verify your email", html);

    return { message: "User registered. Verification email sent." };
  }

  async registerAdmin(dto: Partial<Admin> & CreateAdminDto) {
    const candidate = await this.adminsService.findByEmail(dto.email);
    if (candidate) throw new ConflictException("Admin already exists");

    return this.adminsService.create({
      ...dto,
      role: dto.role || "admin",
    });
  }

  async loginUser(dto: LoginDto, res: Response) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException("Invalid email or password");

    const match = await bcrypt.compare(dto.password, user.password);
    if (!match) throw new UnauthorizedException("Invalid email or password");

    const payload = { id: user.id, email: user.email, role: "user" };
    const { accessToken, refreshToken } = await this.generateTokens(payload);

    await this.usersService.update(user.id, {
      refresh_token: await bcrypt.hash(refreshToken, 7),
    });

    res.cookie("refreshToken", refreshToken, {
      maxAge:
        Number(process.env.COOKIE_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return { message: "User logged in", id: user.id, accessToken };
  }

  async loginAdmin(dto: LoginDto, res: Response) {
    const admin = await this.adminsService.findByEmail(dto.email);
    if (!admin) throw new UnauthorizedException("Invalid email or password");

    console.log(await bcrypt.compare(dto.password, admin.password));

    const match = await bcrypt.compare(dto.password, admin.password);
    if (!match) throw new UnauthorizedException("Invalid email or password");

    const payload = { id: admin.id, email: admin.email, role: admin.role };
    const { accessToken, refreshToken } = await this.generateTokens(payload);

    await this.adminsService.update(admin.id, {
      refresh_token: await bcrypt.hash(refreshToken, 7),
    });

    res.cookie("refreshToken", refreshToken, {
      maxAge:
        Number(process.env.COOKIE_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return { message: "Admin logged in", id: admin.id, accessToken };
  }

  async logoutUser(refreshToken: string, res: Response) {
    const decoded: any = this.jwtService.verify(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET || "default_refresh_secret",
    });

    await this.usersService.update(decoded.id, { refresh_token: null });
    res.clearCookie("refreshToken");

    return { message: "User logged out" };
  }

  async logoutAdmin(refreshToken: string, res: Response) {
    const decoded: any = this.jwtService.verify(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET || "default_refresh_secret",
    });

    await this.adminsService.update(decoded.id, { refresh_token: null });
    res.clearCookie("refreshToken");

    return { message: "Admin logged out" };
  }

  async refreshUserToken(userId: number, refreshToken: string, res: Response) {
    if (!refreshToken)
      throw new ForbiddenException("No refresh token provided");

    let decoded: any;
    try {
      decoded = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch (err) {
      throw new ForbiddenException("Invalid refresh token");
    }

    if (userId !== decoded.id) throw new ForbiddenException("Forbidden");

    const user = await this.usersService.findOne(userId);
    if (!user || !user.refresh_token) throw new ForbiddenException("Forbidden");

    const match = await bcrypt.compare(refreshToken, user.refresh_token);
    if (!match) throw new ForbiddenException("Forbidden");

    const payload = { id: user.id, email: user.email, role: "user" };
    const { accessToken, refreshToken: newRefresh } =
      await this.generateTokens(payload);

    await this.usersService.update(user.id, {
      refresh_token: await bcrypt.hash(newRefresh, 7),
    });

    res.cookie("refreshToken", newRefresh, {
      maxAge:
        Number(process.env.COOKIE_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return { message: "User refreshed", userId: user.id, accessToken };
  }

  async refreshAdminToken(
    adminId: number,
    refreshToken: string,
    res: Response
  ) {
    const decoded: any = this.jwtService.verify(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET,
    });

    if (adminId !== decoded.id) throw new ForbiddenException("Forbidden");

    const admin = await this.adminsService.findOne(adminId);
    if (!admin || !admin.refresh_token)
      throw new ForbiddenException("Forbidden");

    const match = await bcrypt.compare(refreshToken, admin.refresh_token);
    if (!match) throw new ForbiddenException("Forbidden");

    const payload = { id: admin.id, email: admin.email, role: admin.role };
    const { accessToken, refreshToken: newRefresh } =
      await this.generateTokens(payload);

    await this.adminsService.update(admin.id, {
      refresh_token: await bcrypt.hash(newRefresh, 7),
    });

    res.cookie("refreshToken", newRefresh, {
      maxAge:
        Number(process.env.COOKIE_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return { message: "Admin refreshed", adminId: admin.id, accessToken };
  }
}
