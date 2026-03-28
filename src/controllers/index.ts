import { Request, Response } from "express";
import * as services from "../services";

export const authController = {
  async login(req: Request, res: Response) {
    try {
      const { username } = req.body;
      const user = await services.authService.login(username);
      res.json({ id: user.id, username: user.username });
    } catch (error) {
      res.status(400).json({ error: "Invalid login" });
    }
  },
};

export const studyPlanController = {
  async upload(req: Request, res: Response) {
    try {
      const result = await services.studyPlanService.uploadPlans(req.userId!, req.body.data);
      res.json(result);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getByDate(req: Request, res: Response) {
    try {
      const { date } = req.query;
      const plans = await services.studyPlanService.getPlanByDate(
        req.userId!,
        new Date(date as string)
      );
      res.json(plans);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getWeekly(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const plans = await services.studyPlanService.getWeeklyPlan(
        req.userId!,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(plans);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const plans = await services.studyPlanService.getAllPlans(req.userId!);
      res.json(plans);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async markAsDone(req: Request, res: Response) {
    try {
      const { studyPlanId } = req.body;
      const plan = await services.studyPlanService.markAsDone(req.userId!, studyPlanId);
      res.json(plan);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },
};

export const progressController = {
  async log(req: Request, res: Response) {
    try {
      const progress = await services.progressService.logProgress(req.userId!, req.body);
      res.json(progress);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getByDate(req: Request, res: Response) {
    try {
      const { date } = req.query;
      const progress = await services.progressService.getProgressByDate(
        req.userId!,
        new Date(date as string)
      );
      res.json(progress);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getByDateRange(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const progress = await services.progressService.getProgressByDateRange(
        req.userId!,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(progress);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getDashboard(req: Request, res: Response) {
    try {
      const data = await services.progressService.getDashboardProgress(req.userId!);
      res.json(data);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getStudiedTopicsByDate(req: Request, res: Response) {
    try {
      const { date } = req.query;
      const topics = await services.progressService.getStudiedTopicsByDate(
        req.userId!,
        new Date(date as string)
      );
      res.json(topics);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getStudiedTopicsRange(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const topics = await services.progressService.getStudiedTopicsRange(
        req.userId!,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(topics);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },
};

export const revisionController = {
  async getTodayRevisions(req: Request, res: Response) {
    try {
      const revisions = await services.revisionService.getTodayRevisions(req.userId!);
      res.json(revisions);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getUpcomingRevisions(req: Request, res: Response) {
    try {
      const { frequency } = req.query;
      const revisions = await services.revisionService.getUpcomingRevisions(
        req.userId!,
        (frequency as string) || "daily"
      );
      res.json(revisions);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async complete(req: Request, res: Response) {
    try {
      const { revisionId } = req.body;
      const revision = await services.revisionService.completeRevision(req.userId!, revisionId);
      res.json(revision);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getByDateRange(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const revisions = await services.revisionService.getRevisionsByDateRange(
        req.userId!,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(revisions);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },
};

export const backlogController = {
  async getBacklog(req: Request, res: Response) {
    try {
      const backlog = await services.backlogService.getBacklog(req.userId!);
      res.json(backlog);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async markComplete(req: Request, res: Response) {
    try {
      const { backlogId } = req.body;
      await services.backlogService.markBacklogComplete(req.userId!, backlogId);
      res.json({ message: "Backlog item completed" });
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },
};

export const focusController = {
  async startSession(req: Request, res: Response) {
    try {
      const session = await services.focusService.startFocusSession(req.userId!, req.body);
      res.json(session);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getActive(req: Request, res: Response) {
    try {
      const session = await services.focusService.getActiveSession(req.userId!);
      res.json(session);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async stopSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.body;
      const result = await services.focusService.stopFocusSession(req.userId!, sessionId);
      res.json(result);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },

  async getByDateRange(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const sessions = await services.focusService.getFocusSessionsByDateRange(
        req.userId!,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(sessions);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },
};

export const dashboardController = {
  async getDashboard(req: Request, res: Response) {
    try {
      const data = await services.dashboardService.getDashboardData(req.userId!);
      res.json(data);
    } catch (error: any) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  },
};
