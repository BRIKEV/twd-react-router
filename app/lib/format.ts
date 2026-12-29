const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC", // the same text on the server and in the browser
});

export const formatDateTime = (date: string) => dateTime.format(new Date(date));
