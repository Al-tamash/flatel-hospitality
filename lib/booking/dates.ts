const hyderabadDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", dateStyle: "short" });

function parseDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Enter valid check-in and check-out dates.");
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Enter valid check-in and check-out dates.");
  }
  return date;
}

export function validateBookingDates(start: string, end: string, now = new Date()) {
  const checkIn = parseDate(start);
  const checkOut = parseDate(end);
  if (start < hyderabadDate.format(now)) throw new Error("Check-in date cannot be in the past.");
  if (checkOut <= checkIn) throw new Error("Check-out date must be after check-in date.");
  return { checkIn, checkOut, nights: (checkOut.getTime() - checkIn.getTime()) / 86_400_000 };
}
