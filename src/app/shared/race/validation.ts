import { type SchemaPath, validate } from '@angular/forms/signals';

/** Marks a string field required after trimming surrounding whitespace. */
export function requiredTrimmed(
  path: SchemaPath<string | string[]>,
  message: string,
): void {
  validate(path, ({ value }) => {
    const current = value();
    const filled = Array.isArray(current)
      ? current.some((item) => item.trim())
      : current.trim();
    return filled
      ? null
      : {
          kind: 'required',
          message,
        };
  });
}
