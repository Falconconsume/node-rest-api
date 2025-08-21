import { IsInt, IsBoolean, IsOptional } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class GetContactsInterfaceQuery {
  @IsInt()
  @Type(() => Number)
  limit: number;

  @IsInt()
  @Type(() => Number)
  page: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  favorite: boolean;
}
