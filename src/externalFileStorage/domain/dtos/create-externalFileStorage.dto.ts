import { IsString } from 'class-validator';

export class CreateExternalFileStorageDto {
  @IsString()
  name: string;
}
