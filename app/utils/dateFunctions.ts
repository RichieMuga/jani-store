import { addDays } from 'date-fns';

/**
 * Add business days to a date.
 * @param startDate - The starting date.
 * @param businessDaysToAdd - Number of business days to add.
 * @returns New date after adding the business days.
 */
export function addBusinessDays(startDate: Date, businessDaysToAdd: number): Date {
  let currentDate = new Date(startDate);
  let daysAdded = 0;

  while (daysAdded < businessDaysToAdd) {
    currentDate = addDays(currentDate, 1);
    // Check if it's a weekend (Saturday or Sunday)
    if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
      daysAdded += 1;
    }
  }

  return currentDate;
}

