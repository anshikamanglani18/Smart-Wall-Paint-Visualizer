
const express = require("express");
const mongoose = require("mongoose");

const User = require("../models/User");
const Project = require("../models/Project");
const Color = require("../models/Color");
const Pattern = require("../models/Pattern");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// =====================================
// ADMIN DASHBOARD STATISTICS
// =====================================

router.get("/stats", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [
      totalUsers,
      totalProjects,
      totalColors,
      totalPatterns
    ] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments(),
      Color.countDocuments({ isActive: true }),
      Pattern.countDocuments({ isActive: true })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalProjects,
        totalColors,
        totalPatterns
      }
    });
  } catch (error) {
    console.error("Admin statistics error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics."
    });
  }
});

// =====================================
// ADMIN USER MANAGEMENT
// =====================================

router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalUsers: users.length,
      users
    });
  } catch (error) {
    console.error("Admin users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch users."
    });
  }
});

// =====================================
// GET ALL PAINT COLORS
// =====================================

router.get("/colors", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const colors = await Color.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalColors: colors.length,
      colors
    });
  } catch (error) {
    console.error("Fetch colors error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch paint colors."
    });
  }
});

// =====================================
// ADD NEW PAINT COLOR
// =====================================

router.post("/colors", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const {
      name,
      hexCode,
      brand,
      finishes,
      categories,
      description
    } = req.body;

    if (!name || !hexCode) {
      return res.status(400).json({
        success: false,
        message: "Color name and HEX code are required."
      });
    }

    const newColor = await Color.create({
      name,
      hexCode,
      brand,
      finishes,
      categories,
      description
    });

    res.status(201).json({
      success: true,
      message: "Paint color added successfully.",
      color: newColor
    });
  } catch (error) {
    console.error("Add color error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add paint color."
    });
  }
});

// =====================================
// UPDATE EXISTING PAINT COLOR
// =====================================

router.put("/colors/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid color ID."
      });
    }

    const {
      name,
      hexCode,
      brand,
      finishes,
      categories,
      description,
      isActive
    } = req.body;

    const updatedColor = await Color.findByIdAndUpdate(
      req.params.id,
      {
        name,
        hexCode,
        brand,
        finishes,
        categories,
        description,
        isActive
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedColor) {
      return res.status(404).json({
        success: false,
        message: "Paint color not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Paint color updated successfully.",
      color: updatedColor
    });
  } catch (error) {
    console.error("Update color error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update paint color."
    });
  }
});

// =====================================
// DELETE PAINT COLOR
// =====================================

router.delete("/colors/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid color ID."
      });
    }

    const deletedColor = await Color.findByIdAndDelete(req.params.id);

    if (!deletedColor) {
      return res.status(404).json({
        success: false,
        message: "Paint color not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Paint color deleted successfully."
    });
  } catch (error) {
    console.error("Delete color error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete paint color."
    });
  }
});

// =====================================
// GET ALL PATTERNS
// =====================================

router.get("/patterns", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const patterns = await Pattern.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalPatterns: patterns.length,
      patterns
    });
  } catch (error) {
    console.error("Fetch patterns error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch patterns."
    });
  }
});

// =====================================
// ADD NEW PATTERN
// =====================================

router.post("/patterns", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const {
      name,
      imageUrl,
      category,
      description,
      isActive
    } = req.body;

    if (!name || !imageUrl || !category) {
      return res.status(400).json({
        success: false,
        message: "Pattern name, image URL and category are required."
      });
    }

    const newPattern = await Pattern.create({
      name,
      imageUrl,
      category,
      description,
      isActive
    });

    res.status(201).json({
      success: true,
      message: "Pattern added successfully.",
      pattern: newPattern
    });
  } catch (error) {
    console.error("Add pattern error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add pattern."
    });
  }
});

// =====================================
// UPDATE EXISTING PATTERN
// =====================================

router.put("/patterns/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pattern ID."
      });
    }

    const {
      name,
      imageUrl,
      category,
      description,
      isActive
    } = req.body;

    const updatedPattern = await Pattern.findByIdAndUpdate(
      req.params.id,
      {
        name,
        imageUrl,
        category,
        description,
        isActive
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedPattern) {
      return res.status(404).json({
        success: false,
        message: "Pattern not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Pattern updated successfully.",
      pattern: updatedPattern
    });
  } catch (error) {
    console.error("Update pattern error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update pattern."
    });
  }
});

// =====================================
// DELETE PATTERN
// =====================================

router.delete("/patterns/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pattern ID."
      });
    }

    const deletedPattern = await Pattern.findByIdAndDelete(req.params.id);

    if (!deletedPattern) {
      return res.status(404).json({
        success: false,
        message: "Pattern not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Pattern deleted successfully."
    });
  } catch (error) {
    console.error("Delete pattern error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete pattern."
    });
  }
});

// =====================================
// GET ALL SAVED PROJECTS
// =====================================

router.get("/projects", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalProjects: projects.length,
      projects
    });
  } catch (error) {
    console.error("Fetch saved projects error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch saved projects."
    });
  }
});

// =====================================
// DELETE SAVED PROJECT
// =====================================

router.delete("/projects/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID."
      });
    }

    const deletedProject = await Project.findByIdAndDelete(req.params.id);

    if (!deletedProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Saved project deleted successfully."
    });
  } catch (error) {
    console.error("Delete saved project error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete saved project."
    });
  }
});

module.exports = router;
