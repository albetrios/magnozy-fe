/** Splits `YYYY-MM-DDTHH:mm` into its date and time halves. */
export function splitDateTime(value: string): {
  date: string | null;
  time: string | null;
} {
  const [date, time] = value.split('T');
  return {
    date: date === undefined || date === '' ? null : date,
    time: time ? time.slice(0, 5) : null,
  };
}
