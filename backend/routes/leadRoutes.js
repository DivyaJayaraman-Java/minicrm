// File: routes/leadRoutes.js
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getLeads,
  addLead,
  updateLead,
  deleteLead,
  convertLead,
} from "../controllers/leadController.js";

const router = express.Router();

// Apply protect middleware to all routes
router.use(protect);

router.get("/", getLeads);
router.post("/", addLead);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);
router.post("/:id/convert", convertLead);

export default router;
