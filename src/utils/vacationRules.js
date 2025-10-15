/**
 * Utilities for vacation calculations and rules.
 * - 18 month expiry from generation date
 * - Annual recharge on anniversary
 * - Simple helpers for computing expiries and balances
 */
import {
  addMonths,
  differenceInCalendarDays,
  addYears,
  isAfter,
} from "date-fns";

export const EXPIRY_MONTHS = 18;

export function expiryDateFrom(grantDate) {
  return addMonths(new Date(grantDate), EXPIRY_MONTHS);
}

export function daysUntilExpiry(grantDate) {
  const exp = expiryDateFrom(grantDate);
  return differenceInCalendarDays(exp, new Date());
}

export function isExpired(grantDate) {
  return isAfter(new Date(), expiryDateFrom(grantDate));
}

export function anniversaryDate(hireDate, yearOffset = 0) {
  const base = new Date(hireDate);
  return addYears(base, yearOffset);
}

// Placeholder: Mexican law days by years of service (simple example)
export function daysByServiceYears(years) {
  // This is a simplified table. Replace with exact law values if needed.
  if (years < 1) return 6;
  if (years < 2) return 8;
  if (years < 3) return 10;
  if (years < 4) return 12;
  return 12 + Math.floor((years - 4) / 5) * 2;
}
