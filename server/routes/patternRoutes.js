
const express = require("express");
const Pattern = require("../models/Pattern");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET all active patterns for logged-in users
router.get("/", authMiddleware, async (req, res) => {
  try {
    const patterns = await Pattern.find({
      isActive: true
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalPatterns: patterns.length,
      patterns
    });

  } catch (error) {
    console.error("Fetch user patterns error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch patterns."
    });
  }
});

module.exports = router;
