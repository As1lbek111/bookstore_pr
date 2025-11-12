import { IsOptional, IsString, IsEmail, IsBoolean, IsDateString, IsIn, IsNumber, Min } from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class QueryUserDto {
  @ApiPropertyOptional({ example: "user@example.com" })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: "john" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_email_verified?: boolean;

  @ApiPropertyOptional({ example: "2025-01-01T00:00:00.000Z" })
  @IsOptional()
  @IsDateString()
  date_from?: string;

  @ApiPropertyOptional({ example: "2025-12-31T23:59:59.999Z" })
  @IsOptional()
  @IsDateString()
  date_to?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({ enum: ["created_at"], example: "created_at" })
  @IsOptional()
  @IsIn(["created_at"]) 
  sort_by?: "created_at";

  @ApiPropertyOptional({ enum: ["ASC", "DESC"], example: "DESC" })
  @IsOptional()
  @IsIn(["ASC", "DESC"]) 
  sort_order?: "ASC" | "DESC";
}
