import { test, expect } from 'bun:test';
import { foo } from '../src/foo';

test('foo', () => {
    expect(foo()).toBe('foo');
});
