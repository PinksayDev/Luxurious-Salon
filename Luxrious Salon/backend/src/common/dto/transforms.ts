import { Transform } from 'class-transformer';

// Small helpers used on request fields before they are validated.

/** Removes spaces at the start and end of text. */
export const Trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

/** Trims text and treats an empty value as "not provided". */
export const TrimToUndefined = () =>
  Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  });

/** Turns "true"/"false" text (as sent by upload forms) into real true/false. */
export const ToBoolean = () =>
  Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  });

/** Turns number text (as sent by upload forms and web addresses) into a real number. */
export const ToNumber = () =>
  Transform(({ value }) => {
    if (value === '' || value === null || value === undefined) return undefined;
    const number = Number(value);
    return Number.isNaN(number) ? value : number;
  });
