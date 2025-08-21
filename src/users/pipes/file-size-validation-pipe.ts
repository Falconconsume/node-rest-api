import {
  Injectable,
  ArgumentMetadata,
  PipeTransform,
  BadRequestException,
} from '@nestjs/common';
import dimensions from 'image-size';

@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (!value?.buffer) {
      throw new BadRequestException('Файл не завантажено');
    }

    const { width, height } = dimensions(value.buffer);

    if (width !== 250 || height !== 250) {
      throw new BadRequestException(
        'Зображення має бути розміром 250x250 пікселів',
      );
    }

    return value;
  }
}
