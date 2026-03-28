import repositories from "../repositories";
import { getRevisionDates } from "../utils/dateHelpers";
import { AppError } from "../utils/errors";
import dayjs from "dayjs";

// Centralized function for creating revision schedules
export const createRevisionSchedule = async (
  userId: string,
  topic: string,
  subject: string,
  date: Date,
  sourceType: string = "progress"
) => {
  const revisionDates = getRevisionDates(new Date(date));

  for (const revision of revisionDates) {
    // Check if revision already exists
    const existing = await repositories.revisionRepository.findExistingRevision(
      userId,
      topic,
      subject,
      revision.date
    );

    if (!existing) {
      await repositories.revisionRepository.create(userId, {
        topic,
        subject,
        originalDate: date,
        revisionDate: revision.date,
        revisionNumber: revision.revisionNumber,
        sourceType,
      });
    }
  }
};

export const authService = {
  async login(username: string) {
    if (!username || username.trim().length < 3 || username.length > 50) {
      throw new AppError(400, "Invalid username");
    }
    return repositories.userRepository.findOrCreate(username);
  },
};

export const studyPlanService = {
  async uploadPlans(userId: string, data: any[]) {
    if (!data || data.length === 0) {
      throw new AppError(400, "No data provided");
    }

    // Validate data
    const validatedData = data.map((item) => {
      if (!item.date || !item.subject || !item.topic || !item.plannedHours) {
        throw new AppError(400, "Missing required fields");
      }
      return {
        date: new Date(item.date),
        subject: item.subject.toString().trim(),
        topic: item.topic.toString().trim(),
        plannedHours: parseFloat(item.plannedHours),
      };
    });

    await repositories.studyPlanRepository.createMany(userId, validatedData);
    return { message: "Study plans uploaded successfully", count: validatedData.length };
  },

  async getPlanByDate(userId: string, date: Date) {
    return repositories.studyPlanRepository.findByDate(userId, date);
  },

  async getWeeklyPlan(userId: string, startDate: Date, endDate: Date) {
    return repositories.studyPlanRepository.findByWeek(userId, startDate, endDate);
  },

  async getAllPlans(userId: string) {
    return repositories.studyPlanRepository.findAll(userId);
  },

  async markAsDone(userId: string, studyPlanId: string) {
    const plan = await repositories.studyPlanRepository.markAsDone(studyPlanId);
    
    // Create revisions using centralized function
    await createRevisionSchedule(
      userId,
      plan.topic,
      plan.subject,
      plan.date,
      "study-plan"
    );

    return plan;
  },

  async moveUncompletedPlansToBacklog(userId: string, date: Date) {
    // Get plans for the past day that are not completed
    const plans = await repositories.studyPlanRepository.findByDate(userId, date);
    const incompletePlans = plans.filter((p: any) => !p.completed);

    for (const plan of incompletePlans) {
      await repositories.backlogRepository.create(userId, {
        subject: plan.subject,
        topic: plan.topic,
        type: "Study",
        label: "studyplan",
        date: plan.date,
      });
    }

    return incompletePlans;
  },
};

export const progressService = {
  async logProgress(userId: string, data: any) {
    const progress = await repositories.progressRepository.create(userId, data);

    // Create revisions using centralized function
    await createRevisionSchedule(
      userId,
      data.topic,
      data.subject,
      data.date,
      "progress"
    );

    // Update streak
    await streakService.updateStreak(userId);

    return progress;
  },

  async getProgressByDate(userId: string, date: Date) {
    return repositories.progressRepository.findByDate(userId, date);
  },

  async getProgressByDateRange(userId: string, startDate: Date, endDate: Date) {
    return repositories.progressRepository.findByDateRange(userId, startDate, endDate);
  },

  async getDashboardProgress(userId: string) {
    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const thisWeek = await repositories.progressRepository.findByDateRange(userId, sevenDaysAgo, today);
    const totalHours = thisWeek.reduce((acc, p) => acc + p.actualHours, 0);

    // Get today's progress
    const todayProgress = await repositories.progressRepository.findByDate(userId, today);
    const todayHours = todayProgress.reduce((acc, p) => acc + p.actualHours, 0);

    return {
      totalHoursThisWeek: totalHours,
      todayHours,
      todayTarget: 4,
      todayRemaining: Math.max(0, 4 - todayHours),
      completion: Math.min(100, (todayHours / 4) * 100),
    };
  },

  async getStudiedTopicsByDate(userId: string, date: Date) {
    return repositories.progressRepository.findByDate(userId, date);
  },

  async getStudiedTopicsRange(userId: string, startDate: Date, endDate: Date) {
    return repositories.progressRepository.findByDateRange(userId, startDate, endDate);
  },
};

export const revisionService = {
  async generateRevisions(userId: string, data: any) {
    // Use centralized function
    await createRevisionSchedule(
      userId,
      data.topic,
      data.subject,
      data.date,
      "progress"
    );
  },

  async getTodayRevisions(userId: string) {
    const revisions = await repositories.revisionRepository.findTodayRevisions(userId);

    // Check for missed revisions and move them to backlog
    const missedRevisions = await repositories.revisionRepository.getMissedRevisions(userId);
    for (const revision of missedRevisions) {
      await repositories.backlogRepository.create(userId, {
        subject: revision.subject,
        topic: revision.topic,
        type: "Revision",
        label: "revision",
        date: revision.revisionDate,
      });
      await repositories.revisionRepository.updateStatus(revision.id, "missed");
    }

    return revisions;
  },

  async completeRevision(userId: string, revisionId: string) {
    const revision = await repositories.revisionRepository.updateStatus(revisionId, "completed");
    return revision;
  },

  async getRevisionsByDateRange(userId: string, startDate: Date, endDate: Date) {
    return repositories.revisionRepository.findByDateRange(userId, startDate, endDate);
  },

  async getUpcomingRevisions(userId: string, frequency: string) {
    const today = new Date();
    let startDate = new Date(today);
    let endDate = new Date(today);

    if (frequency === "daily") {
      endDate = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000);
    } else if (frequency === "weekly") {
      endDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else if (frequency === "monthly") {
      endDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    }

    return repositories.revisionRepository.findByDateRange(userId, startDate, endDate);
  },
};

export const backlogService = {
  async getBacklog(userId: string) {
    return repositories.backlogRepository.findAll(userId);
  },

  async markBacklogComplete(userId: string, backlogId: string) {
    return repositories.backlogRepository.delete(backlogId);
  },

  async getBacklogByDateRange(userId: string, startDate: Date, endDate: Date) {
    return repositories.backlogRepository.findByDateRange(userId, startDate, endDate);
  },
};

export const focusService = {
  async startFocusSession(userId: string, data: any) {
    // Check if there's already an active session
    const existingActive = await repositories.focusSessionRepository.findActiveByUserId(userId);
    
    // If there is, end it as expired if it's been running for more than 6 hours
    if (existingActive) {
      const startTime = new Date(existingActive.startTime);
      const duration = Math.floor((Date.now() - startTime.getTime()) / 1000);
      
      if (duration > 6 * 60 * 60) { // 6 hours in seconds
        await repositories.focusSessionRepository.update(existingActive.id, {
          status: "expired",
          endTime: new Date(),
          duration: duration,
        });
      } else {
        // Return the existing session instead of creating a duplicate
        return existingActive;
      }
    }

    // Create new session
    return repositories.focusSessionRepository.create(userId, {
      ...data,
      startTime: new Date(),
    });
  },

  async getActiveSession(userId: string) {
    const session = await repositories.focusSessionRepository.findActiveByUserId(userId);
    
    if (!session) {
      return null;
    }

    // Check if session has expired (6 hours)
    const startTime = new Date(session.startTime);
    const duration = Math.floor((Date.now() - startTime.getTime()) / 1000);
    
    if (duration > 6 * 60 * 60) {
      // Mark as expired
      await repositories.focusSessionRepository.update(session.id, {
        status: "expired",
        endTime: new Date(),
        duration,
      });
      return null;
    }

    return {
      ...session,
      elapsedSeconds: duration,
    };
  },

  async stopFocusSession(userId: string, sessionId: string) {
    const session = await repositories.focusSessionRepository.findById(sessionId);
    
    if (!session || session.userId !== userId) {
      throw new AppError(404, "Session not found");
    }

    if (session.status !== "active") {
      throw new AppError(400, "Session is not active");
    }

    const startTime = new Date(session.startTime);
    const duration = Math.floor((Date.now() - startTime.getTime()) / 1000); // in seconds

    // Check if duration exceeds 6 hours
    if (duration > 6 * 60 * 60) {
      // Mark as expired and don't save to progress
      await repositories.focusSessionRepository.update(sessionId, {
        status: "expired",
        endTime: new Date(),
        duration,
      });
      return { message: "Session expired - not recorded", status: "expired" };
    }

    // Convert duration from seconds to hours
    const durationInHours = duration / 3600;

    // Save to progress table
    await repositories.progressRepository.create(userId, {
      date: new Date(),
      subject: session.subject,
      topic: session.topic,
      actualHours: durationInHours,
    });

    // Create revisions
    await createRevisionSchedule(
      userId,
      session.topic,
      session.subject,
      new Date(),
      "focus-timer"
    );

    // Update streak
    await streakService.updateStreak(userId);

    // Mark session as completed
    await repositories.focusSessionRepository.update(sessionId, {
      status: "completed",
      endTime: new Date(),
      duration,
    });

    return {
      message: "Session saved successfully",
      status: "completed",
      durationInHours,
    };
  },

  async getFocusSessionsByDateRange(userId: string, startDate: Date, endDate: Date) {
    return repositories.focusSessionRepository.findByDateRange(userId, startDate, endDate);
  },

  async getDailySummary(userId: string, date: Date) {
    return repositories.focusSessionRepository.getDailySummary(userId, date);
  },
};

export const streakService = {
  async updateStreak(userId: string) {
    const streak = await repositories.streakRepository.findOrCreate(userId);

    // Check if progress was logged today
    const today = new Date();
    const todayProgress = await repositories.progressRepository.findByDate(userId, today);

    if (todayProgress.length > 0) {
      // Check if it's a consecutive day
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const yesterdayProgress = await repositories.progressRepository.findByDate(userId, yesterday);

      if (yesterdayProgress.length > 0 || streak.currentStreak === 0) {
        await repositories.streakRepository.updateStreak(userId, streak.currentStreak + 1);
      } else {
        await repositories.streakRepository.updateStreak(userId, 1);
      }
    }

    return repositories.streakRepository.getStreak(userId);
  },

  async getStreak(userId: string) {
    return repositories.streakRepository.getStreak(userId);
  },
};

export const dashboardService = {
  async getDashboardData(userId: string) {
    const today = new Date();
    const weekStart = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);

    const progress = await repositories.progressRepository.findByDateRange(
      userId,
      weekStart,
      today
    );

    const focusSessions = await repositories.focusSessionRepository.findByDateRange(
      userId,
      weekStart,
      today
    );

    // Convert focus session duration from seconds to hours
    const focusHours = focusSessions
      .filter(s => s.status === "completed" && s.duration)
      .reduce((total, session) => total + (session.duration! / 3600), 0);

    const weeklyByDay: Record<string, number> = {};
    progress.forEach((p) => {
      const day = new Date(p.date).toLocaleDateString("en-US");
      weeklyByDay[day] = (weeklyByDay[day] || 0) + p.actualHours;
    });

    focusSessions.forEach((s) => {
      if (s.status === "completed" && s.duration) {
        const day = new Date(s.date).toLocaleDateString("en-US");
        weeklyByDay[day] = (weeklyByDay[day] || 0) + (s.duration / 3600);
      }
    });

    const subjectDistribution: Record<string, number> = {};
    progress.forEach((p) => {
      subjectDistribution[p.subject] = (subjectDistribution[p.subject] || 0) + p.actualHours;
    });

    focusSessions.forEach((s) => {
      if (s.status === "completed" && s.duration) {
        subjectDistribution[s.subject] = (subjectDistribution[s.subject] || 0) + (s.duration / 3600);
      }
    });

    const todayProgress = await progressService.getDashboardProgress(userId);
    const todayFocusSessions = await repositories.focusSessionRepository.getDailySummary(userId, today);
    const todayFocusHours = ((todayFocusSessions._sum?.duration || 0) / 3600);

    const streak = await streakService.getStreak(userId);

    return {
      todayProgress: {
        ...todayProgress,
        todayHours: todayProgress.todayHours + todayFocusHours,
        todayRemaining: Math.max(0, todayProgress.todayTarget - (todayProgress.todayHours + todayFocusHours)),
        completion: Math.min(100, ((todayProgress.todayHours + todayFocusHours) / todayProgress.todayTarget) * 100),
      },
      streak: streak?.currentStreak || 0,
      weeklyData: Object.entries(weeklyByDay).map(([day, hours]) => ({
        day,
        hours,
      })),
      subjectDistribution: Object.entries(subjectDistribution).map(([subject, hours]) => ({
        subject,
        hours,
      })),
    };
  },
};
