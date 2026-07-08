/**
 * Injected time source. Application code never calls `new Date()`
 * directly so use cases are trivially testable with a frozen clock.
 */
export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date(),
};
