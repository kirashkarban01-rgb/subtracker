export const sharedCalendarPrefix = '#shared-calendar/';

export function sharedCalendarUrl(token: string) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = sharedCalendarPrefix + token;
  return url.href;
}
