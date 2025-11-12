import { IsOptional, IsString, IsBoolean, IsInt } from "class-validator";

export class CreateNotificationDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsInt()
  userId?: number;

  @IsOptional()
  @IsInt()
  adminId?: number;
}
