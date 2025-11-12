import { IsString, IsOptional, Length, IsDateString } from "class-validator";

export class CreateAuthorDto {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsDateString()
  birth_date?: Date;
}
