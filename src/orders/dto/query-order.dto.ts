import { IsEnum, IsOptional, IsNumber, IsDateString, IsIn, Min } from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class QueryOrderDto {
  @ApiPropertyOptional({ enum: ["pending", "confirmed", "cancelled"], example: "pending" })
  @IsOptional()
  @IsEnum(["pending", "confirmed", "cancelled"])
  status?: string;

  @ApiPropertyOptional({ enum: ["preparing", "on_the_way", "delivered"], example: "preparing" })
  @IsOptional()
  @IsEnum(["preparing", "on_the_way", "delivered"])
  delivery_status?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  user_id?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  courier_id?: number;

  @ApiPropertyOptional({ example: "2025-01-01T00:00:00.000Z" })
  @IsOptional()
  @IsDateString()
  date_from?: string;

  @ApiPropertyOptional({ example: "2025-12-31T23:59:59.999Z" })
  @IsOptional()
  @IsDateString()
  date_to?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_total?: number;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_total?: number;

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

  @ApiPropertyOptional({ enum: ["created_at", "total_amount"], example: "created_at" })
  @IsOptional()
  @IsIn(["created_at", "total_amount"])
  sort_by?: "created_at" | "total_amount";

  @ApiPropertyOptional({ enum: ["ASC", "DESC"], example: "DESC" })
  @IsOptional()
  @IsIn(["ASC", "DESC"])
  sort_order?: "ASC" | "DESC";
}
