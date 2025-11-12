import { IsString, IsOptional, IsEmail, Length } from "class-validator";

export class CreatePublisherDto {
  @IsString()
  @Length(2, 150)
  name: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsEmail()
  contact_email?: string;

  @IsOptional()
  @IsString()
  @Length(7, 20)
  phone?: string;
}
