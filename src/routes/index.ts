import { Router } from "express";
import * as controllers from "../controllers";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

// Auth routes
router.post("/login", controllers.authController.login);

// Protected routes - require authentication
router.use(authMiddleware);

// Study Plan routes
router.post("/study-plan/upload", controllers.studyPlanController.upload);
router.get("/study-plan/date", controllers.studyPlanController.getByDate);
router.get("/study-plan/weekly", controllers.studyPlanController.getWeekly);
router.get("/study-plan", controllers.studyPlanController.getAll);
router.post("/study-plan/mark-done", controllers.studyPlanController.markAsDone);

// Progress routes
router.post("/progress", controllers.progressController.log);
router.get("/progress/date", controllers.progressController.getByDate);
router.get("/progress/range", controllers.progressController.getByDateRange);
router.get("/progress/dashboard", controllers.progressController.getDashboard);
router.get("/progress/studied-topics/date", controllers.progressController.getStudiedTopicsByDate);
router.get("/progress/studied-topics/range", controllers.progressController.getStudiedTopicsRange);

// Revision routes
router.get("/revision/upcoming", controllers.revisionController.getUpcomingRevisions);
router.get("/revision/today", controllers.revisionController.getTodayRevisions);
router.post("/revision/complete", controllers.revisionController.complete);
router.get("/revision/range", controllers.revisionController.getByDateRange);

// Backlog routes
router.get("/backlog", controllers.backlogController.getBacklog);
router.post("/backlog/complete", controllers.backlogController.markComplete);

// Focus routes
router.post("/focus/start", controllers.focusController.startSession);
router.get("/focus/active", controllers.focusController.getActive);
router.post("/focus/stop", controllers.focusController.stopSession);
router.get("/focus-session/range", controllers.focusController.getByDateRange);

// Dashboard routes
router.get("/dashboard", controllers.dashboardController.getDashboard);

export default router;
