import { type SchemaPath, validate } from '@angular/forms/signals';

/** Marks a string field required after trimming surrounding whitespace. */
export function requiredTrimmed(
  path: SchemaPath<string>,
  message: string,
): void {
  validate(path, ({ value }) =>
    value().trim()
      ? null
      : {
          kind: 'required',
          message,
        },
  );
}
