// File: controllers/leadController.js
import Lead from "../models/Lead.js";
import Opportunity from "../models/Opportunity.js";

// GET /api/leads
export const getLeads = async (req, res) => {
  try {
    // Populate ownerId with name
    let leads = await Lead.find().populate("ownerId", "name");
    res.json(leads);
  } catch (err) {
    console.error("Get Leads Error:", err.message);
    res.status(500).json({ message: "Failed to fetch leads" });
  }
};

// Create lead
export const addLead = async (req, res) => {
  console.log("User in addLead:", req.user); // Debugging
  console.log("Request Body:", req.body);    // Debugging

  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: no user" });
  }

  try {
    const lead = await Lead.create({ ...req.body, ownerId: req.user._id });
    // Populate ownerId before returning
    const populatedLead = await lead.populate("ownerId", "name");
    res.status(201).json(populatedLead);
  } catch (err) {
    console.error("Add Lead Error:", err.message);
    res.status(500).json({ message: "Failed to create lead" });
  }
};

// Update lead
export const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    if (req.user.role !== "manager" && !lead.ownerId.equals(req.user._id))
      return res.status(403).json({ message: "Forbidden" });

    Object.assign(lead, req.body);
    await lead.save();

    const populatedLead = await lead.populate("ownerId", "name");
    res.json(populatedLead);
  } catch (err) {
    console.error("Update Lead Error:", err.message);
    res.status(500).json({ message: "Failed to update lead" });
  }
};

// Delete lead
export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    if (req.user.role !== "manager" && !lead.ownerId.equals(req.user._id))
      return res.status(403).json({ message: "Forbidden" });

    await lead.deleteOne();
    res.json({ message: "Lead deleted" });
  } catch (err) {
    console.error("Delete Lead Error:", err.message);
    res.status(500).json({ message: "Failed to delete lead" });
  }
};

// Convert lead → opportunity
// controllers/leadController.js
export const convertLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    if (req.user.role !== "manager" && !lead.ownerId.equals(req.user._id))
      return res.status(403).json({ message: "Forbidden" });

    const opp = await Opportunity.create({
      title: `${lead.name} – Opportunity`,
      value: req.body.value || 0,
      stage: "Discovery",
      leadId: lead._id,
      ownerId: lead.ownerId,
    });

    lead.status = "Qualified";
    await lead.save();

    // Populate ownerId before sending
    const populatedLead = await Lead.findById(lead._id).populate("ownerId", "name");

    res.json({ opportunity: opp, lead: populatedLead });
  } catch (err) {
    console.error("Convert Lead Error:", err.message);
    res.status(500).json({ message: "Failed to convert lead" });
  }
};
