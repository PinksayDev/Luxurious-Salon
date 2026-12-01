import { Injectable, NotFoundException, PipeTransform } from '@nestjs/common';

/** Checks that an :id in the URL looks like a real record ID before touching the database. */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (typeof value !== 'string' || !/^[a-z0-9]{10,40}$/i.test(value)) {
      throw new NotFoundException('The requested record was not found.');
    }
    return value;
  }
}
