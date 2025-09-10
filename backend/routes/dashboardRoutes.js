import express from "express";
import Lead from "../models/Lead.js";
import Opportunity from "../models/Opportunity.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


// GET /api/dashboard/stats
router.get("/stats", async (req, res) => {
  try {
    const leadStatsAgg = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const oppStatsAgg = await Opportunity.aggregate([
      { $group: { _id: "$stage", count: { $sum: 1 } } },
    ]);

    let leads = {};
    let opportunities = {};
    leadStatsAgg.forEach((l) => (leads[l._id || "New"] = l.count));
    oppStatsAgg.forEach((o) => (opportunities[o._id || "Prospecting"] = o.count));

    res.json({ leads, opportunities });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
});



export default router;
