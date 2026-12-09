import { IsString } from 'class-validator';

export class CreateMetricsDto {
  @IsString()
  name: string;
}
