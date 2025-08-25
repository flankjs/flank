import { fooHelper } from './helper';

export { fooHelper };

export function foo() {
    return fooHelper();
}

/**
 * @param date - The date to add to the foo helper
 * @returns The foo helper result plus the date in ISO format
 */
export function fooWithDate(date: Date) {
    return fooHelper() + date.toISOString();
}
