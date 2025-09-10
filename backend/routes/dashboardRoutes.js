import express from "express";
import Lead from "../models/Lead.js";
import Opportunity from "../models/Opportunity.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/dashboard/stats
// GET /api/dashboard/stats
router.get("/stats", protect, async (req, res) => {
  try {
    // Leads aggregation
    const leadStatsAgg = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // Opportunities aggregation
    const oppStatsAgg = await Opportunity.aggregate([
      { $group: { _id: "$stage", count: { $sum: 1 } } },
    ]);

    let leads = {};
    let opportunities = {};

    // Prepare stats
    leadStatsAgg.forEach((l) => (leads[l._id || "New"] = l.count));
    oppStatsAgg.forEach((o) => (opportunities[o._id || "Prospecting"] = o.count));

    // If user is rep, optionally filter only their leads/opps
    if (req.user.role === "rep") {
      const repLeads = await Lead.find({ ownerId: req.user._id });
      leads = {};
      repLeads.forEach((l) => (leads[l.status] = (leads[l.status] || 0) + 1));

      const repOpps = await Opportunity.find({ ownerId: req.user._id });
      opportunities = {};
      repOpps.forEach((o) => (opportunities[o.stage] = (opportunities[o.stage] || 0) + 1));
    }

    res.json({ leads, opportunities });
  } catch (err) {
    console.error("Dashboard Stats Error:", err.message);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
});


export default router;
