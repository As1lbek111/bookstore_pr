import {
  IsString,
  IsEnum,
  IsPhoneNumber,
  IsOptional,
  IsInt,
  Min,
} from "class-validator";

export class CreateCourierDto {
  @IsString()
  name: string;

  @IsString()
  phone: string;

  @IsEnum(["car", "bike", "motorcycle"])
  vehicle_type: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  avg_delivery_time?: number;
}
