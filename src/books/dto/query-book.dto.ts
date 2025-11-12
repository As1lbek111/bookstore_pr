import { IsOptional, IsEnum, IsString, IsNumber, IsIn, IsBoolean, Min } from "class-validator";
import { Type } from "class-transformer";
import { Genre } from "./create-book.dto";

export class QueryBookDto {
  @IsOptional()
  @IsEnum(Genre)
  genre?: Genre;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  publisher_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  max_price?: number;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  in_stock?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsIn(["created_at", "price", "title"]) 
  sort_by?: "created_at" | "price" | "title";

  @IsOptional()
  @IsIn(["ASC", "DESC"]) 
  sort_order?: "ASC" | "DESC";
}
