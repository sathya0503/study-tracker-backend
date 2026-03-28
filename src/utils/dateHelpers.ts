import dayjs from "dayjs";

export const REVISION_SCHEDULE = [
  { revisionNumber: 1, daysAfter: 1 },
  { revisionNumber: 2, daysAfter: 3 },
  { revisionNumber: 3, daysAfter: 7 },
  { revisionNumber: 4, daysAfter: 15 },
];

export const getRevisionDates = (studyDate: Date) => {
  return REVISION_SCHEDULE.map((schedule) => ({
    ...schedule,
    date: dayjs(studyDate).add(schedule.daysAfter, "days").toDate(),
  }));
};

export const getStartOfDay = (date: Date) => {
  return dayjs(date).startOf("day").toDate();
};

export const getEndOfDay = (date: Date) => {
  return dayjs(date).endOf("day").toDate();
};

export const getStartOfWeek = (date: Date) => {
  return dayjs(date).startOf("week").toDate();
};

export const getEndOfWeek = (date: Date) => {
  return dayjs(date).endOf("week").toDate();
};
