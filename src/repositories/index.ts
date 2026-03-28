import { PrismaClient } from "@prisma/client";
import { v4 as uuid } from "uuid";

const prisma = new PrismaClient();

export const userRepository = {
  async findOrCreate(username: string) {
    return prisma.user.upsert({
      where: { username },
      update: {},
      create: { id: uuid(), username },
    });
  },

  async findById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
    });
  },
};

export const studyPlanRepository = {
  async create(userId: string, data: any) {
    return prisma.studyPlan.create({
      data: {
        id: uuid(),
        userId,
        date: new Date(data.date),
        subject: data.subject,
        topic: data.topic,
        plannedHours: data.plannedHours,
      },
    });
  },

  async createMany(userId: string, data: any[]) {
    return prisma.studyPlan.createMany({
      data: data.map((item) => ({
        id: uuid(),
        userId,
        date: new Date(item.date),
        subject: item.subject,
        topic: item.topic,
        plannedHours: item.plannedHours,
      })),
    });
  },

  async findByDate(userId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.studyPlan.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  },

  async findByWeek(userId: string, startDate: Date, endDate: Date) {
    return prisma.studyPlan.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: "asc" },
    });
  },

  async findAll(userId: string) {
    return prisma.studyPlan.findMany({
      where: { userId },
      orderBy: { date: "desc" },
    });
  },

  async markAsDone(studyPlanId: string) {
    return prisma.studyPlan.update({
      where: { id: studyPlanId },
      data: { completed: true },
    });
  },
};

export const progressRepository = {
  async create(userId: string, data: any) {
    return prisma.progress.create({
      data: {
        id: uuid(),
        userId,
        date: new Date(data.date),
        subject: data.subject,
        topic: data.topic,
        actualHours: data.actualHours,
      },
    });
  },

  async findByDate(userId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.progress.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  },

  async findByDateRange(userId: string, startDate: Date, endDate: Date) {
    return prisma.progress.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: "asc" },
    });
  },

  async findAll(userId: string) {
    return prisma.progress.findMany({
      where: { userId },
      orderBy: { date: "desc" },
    });
  },

  async getSummary(userId: string, days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return prisma.progress.aggregate({
      where: {
        userId,
        date: {
          gte: startDate,
        },
      },
      _sum: {
        actualHours: true,
      },
      _count: true,
    });
  },
};

export const revisionRepository = {
  async create(userId: string, data: any) {
    return prisma.revision.create({
      data: {
        id: uuid(),
        userId,
        topic: data.topic,
        subject: data.subject,
        originalDate: new Date(data.originalDate),
        revisionDate: new Date(data.revisionDate),
        revisionNumber: data.revisionNumber,
        sourceType: data.sourceType || "progress",
        status: "pending",
      },
    });
  },

  async findTodayRevisions(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return prisma.revision.findMany({
      where: {
        userId,
        revisionDate: {
          gte: today,
          lt: tomorrow,
        },
        status: "pending",
      },
    });
  },

  async updateStatus(revisionId: string, status: string) {
    return prisma.revision.update({
      where: { id: revisionId },
      data: { status },
    });
  },

  async findByDateRange(userId: string, startDate: Date, endDate: Date) {
    return prisma.revision.findMany({
      where: {
        userId,
        revisionDate: {
          gte: startDate,
          lte: endDate,
        },
      },
    });
  },

  async getMissedRevisions(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return prisma.revision.findMany({
      where: {
        userId,
        revisionDate: {
          lt: today,
        },
        status: "pending",
      },
    });
  },

  async findExistingRevision(userId: string, topic: string, subject: string, revisionDate: Date) {
    const startOfDay = new Date(revisionDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(revisionDate);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.revision.findFirst({
      where: {
        userId,
        topic,
        subject,
        revisionDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  },
};

export const backlogRepository = {
  async create(userId: string, data: any) {
    return prisma.backlog.create({
      data: {
        id: uuid(),
        userId,
        subject: data.subject,
        topic: data.topic,
        type: data.type,
        label: data.label || "",
        date: new Date(data.date),
      },
    });
  },

  async findAll(userId: string) {
    return prisma.backlog.findMany({
      where: { userId },
      orderBy: { date: "asc" },
    });
  },

  async delete(backlogId: string) {
    return prisma.backlog.delete({
      where: { id: backlogId },
    });
  },

  async findByDateRange(userId: string, startDate: Date, endDate: Date) {
    return prisma.backlog.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });
  },
};

export const focusSessionRepository = {
  async create(userId: string, data: any) {
    return prisma.focusSession.create({
      data: {
        id: uuid(),
        userId,
        subject: data.subject,
        topic: data.topic,
        startTime: new Date(data.startTime),
        status: "active",
        date: new Date(),
      },
    });
  },

  async findById(sessionId: string) {
    return prisma.focusSession.findUnique({
      where: { id: sessionId },
    });
  },

  async findActiveByUserId(userId: string) {
    return prisma.focusSession.findFirst({
      where: {
        userId,
        status: "active",
      },
    });
  },

  async update(sessionId: string, data: any) {
    return prisma.focusSession.update({
      where: { id: sessionId },
      data,
    });
  },

  async findByDateRange(userId: string, startDate: Date, endDate: Date) {
    return prisma.focusSession.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: "desc" },
    });
  },

  async getDailySummary(userId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.focusSession.aggregate({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: "completed",
      },
      _sum: {
        duration: true,
      },
    });
  },
};

export const streakRepository = {
  async findOrCreate(userId: string) {
    return prisma.streak.upsert({
      where: { userId },
      update: {},
      create: {
        id: uuid(),
        userId,
        currentStreak: 0,
        lastUpdated: new Date(),
      },
    });
  },

  async updateStreak(userId: string, currentStreak: number) {
    return prisma.streak.update({
      where: { userId },
      data: {
        currentStreak,
        lastUpdated: new Date(),
      },
    });
  },

  async getStreak(userId: string) {
    return prisma.streak.findUnique({
      where: { userId },
    });
  },
};

export default {
  userRepository,
  studyPlanRepository,
  progressRepository,
  revisionRepository,
  backlogRepository,
  focusSessionRepository,
  streakRepository,
};
