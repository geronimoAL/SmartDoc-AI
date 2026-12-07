import { IsString } from 'class-validator';

export class CreateIaDto {
  @IsString()
  name: string;
}
