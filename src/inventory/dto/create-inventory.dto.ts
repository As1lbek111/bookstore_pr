import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  IsDateString,
} from "class-validator";

export class CreateInventoryDto {
  @IsInt()
  @Min(0)
  quantity: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  reserved?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  reorder_level?: number;

  @IsOptional()
  @IsString()
  supplier?: string;

  @IsOptional()
  @IsDateString()
  last_restock_date?: string;
}
