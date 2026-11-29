import { BadRequestException, ValidationPipe, type ValidationError } from '@nestjs/common';

/**
 * Checks every request body and query against its DTO rules.
 * - Unknown fields are rejected (stops people sending fields like "status" on a booking).
 * - Errors come back per field, so the frontend can show them next to the right input.
 */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors: ValidationError[]) =>
      new BadRequestException({ message: 'Please check the highlighted fields.', details: flatten(errors) }),
  });
}

function flatten(errors: ValidationError[], parent = ''): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const error of errors) {
    const key = parent ? `${parent}.${error.property}` : error.property;
    if (error.constraints) {
      result[key] = Object.values(error.constraints).map((message) =>
        message.startsWith('property ') ? `"${error.property}" is not an allowed field.` : message,
      );
    }
    if (error.children?.length) Object.assign(result, flatten(error.children, key));
  }
  return result;
}
