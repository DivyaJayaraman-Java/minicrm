import Opportunity from "../models/Opportunity.js";

// Get opportunities
export const getOpportunities = async (req, res) => {
  let opps;
  if (req.user.role === "manager") {
    opps = await Opportunity.find().populate("ownerId", "name email");
  } else {
    opps = await Opportunity.find({ ownerId: req.user._id });
  }
  res.json(opps);
};

// Create opportunity
export const addOpportunity = async (req, res) => {
  const opp = await Opportunity.create({ ...req.body, ownerId: req.user._id });
  res.status(201).json(opp);
};

// Update opportunity
export const updateOpportunity = async (req, res) => {
  const opp = await Opportunity.findById(req.params.id);
  if (!opp) return res.status(404).json({ message: "Opportunity not found" });
  if (req.user.role !== "manager" && !opp.ownerId.equals(req.user._id))
    return res.status(403).json({ message: "Forbidden" });

  Object.assign(opp, req.body);
  await opp.save();
  res.json(opp);
};

// Delete opportunity
export const deleteOpportunity = async (req, res) => {
  const opp = await Opportunity.findById(req.params.id);
  if (!opp) return res.status(404).json({ message: "Opportunity not found" });
  if (req.user.role !== "manager" && !opp.ownerId.equals(req.user._id))
    return res.status(403).json({ message: "Forbidden" });

  await opp.deleteOne();
  res.json({ message: "Opportunity deleted" });
};
