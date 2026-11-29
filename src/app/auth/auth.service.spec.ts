import { environment } from '../../environments/environment';
import { isAllowedUid } from './auth.service';

describe('isAllowedUid', () => {
  it('accepts only the configured uid', () => {
    expect(isAllowedUid(environment.allowedUid)).toBe(true);
    expect(isAllowedUid('someone-else')).toBe(false);
    expect(isAllowedUid(null)).toBe(false);
    expect(isAllowedUid(undefined)).toBe(false);
  });
});
