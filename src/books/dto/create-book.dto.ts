import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export enum Genre {
  FICTION = "fiction",
  NON_FICTION = "non-fiction",
  EDUCATION = "education",
  SCIENCE = "science",
  FANTASY = "fantasy",
  ROMANCE = "romance",
  HISTORY = "history",
}

export class CreateBookDto {
  @ApiProperty({ example: "The Pragmatic Programmer" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: "Classic book on software craftsmanship" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 39.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ enum: Genre, example: Genre.EDUCATION })
  @IsEnum(Genre)
  genre: Genre;

  @ApiProperty({ example: "Andrew Hunt" })
  @IsString()
  @IsNotEmpty()
  author: string;

  @ApiPropertyOptional({ example: 352 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pages?: number;

  @ApiPropertyOptional({ example: "https://example.com/cover.jpg" })
  @IsOptional()
  @IsString()
  cover_url?: string;

  @ApiPropertyOptional({ example: "1999-10-20" })
  @IsOptional()
  published_year?: Date;

  @ApiPropertyOptional({ example: "en" })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;
}
