
const express = require("express");
const mongoose = require("mongoose");

const Project = require("../models/Project");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// =========================
// VALIDATION HELPERS
// =========================

const isValidColor = (color) => {
  return typeof color === "string" &&
    /^#[0-9A-Fa-f]{6}$/.test(color);
};

const isValidImage = (image) => {
  return (
    typeof image === "string" &&
    image.length > 0 &&
    image.length <= 14 * 1024 * 1024 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image)
  );
};

// =========================
// SAVE PROJECT
// POST /api/projects
// =========================

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      projectName,
      imagePreview,
      paintedImage,
      wallPoints,
      activeColor,
      opacity,
      wallSelected,
      isDualTone,
      secondColor,
      splitDirection,
      splitPosition
    } = req.body || {};

    // Image validation
    if (!isValidImage(imagePreview)) {
      return res.status(400).json({
        success: false,
        message: "Valid room image is required."
      });
    }

    if (
      paintedImage !== undefined &&
      paintedImage !== "" &&
      !isValidImage(paintedImage)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid painted image."
      });
    }

    // Color validation
    if (!isValidColor(activeColor)) {
      return res.status(400).json({
        success: false,
        message: "Invalid active color."
      });
    }

    const finalSecondColor = secondColor ?? "#D8C3A5";

    if (!isValidColor(finalSecondColor)) {
      return res.status(400).json({
        success: false,
        message: "Invalid second color."
      });
    }

    // Project name validation
    if (
      projectName !== undefined &&
      (
        typeof projectName !== "string" ||
        projectName.trim().length > 100
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Project name must be at most 100 characters."
      });
    }

    // Opacity validation
    const finalOpacity = opacity ?? 0.55;

    if (
      typeof finalOpacity !== "number" ||
      !Number.isFinite(finalOpacity) ||
      finalOpacity < 0.1 ||
      finalOpacity > 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Opacity must be between 0.1 and 1."
      });
    }

    // Wall points validation
    const finalWallPoints = wallPoints ?? [];

    if (
      !Array.isArray(finalWallPoints) ||
      finalWallPoints.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid wall points."
      });
    }

    for (const point of finalWallPoints) {
      if (
        !point ||
        typeof point.x !== "number" ||
        typeof point.y !== "number" ||
        !Number.isFinite(point.x) ||
        !Number.isFinite(point.y) ||
        point.x < 0 ||
        point.x > 1000 ||
        point.y < 0 ||
        point.y > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid wall point coordinates."
        });
      }
    }

    // Boolean validation
    const finalWallSelected = wallSelected ?? false;
    const finalIsDualTone = isDualTone ?? false;

    if (
      typeof finalWallSelected !== "boolean" ||
      typeof finalIsDualTone !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid wall selection settings."
      });
    }

    // Dual-tone validation
    const finalSplitDirection = splitDirection ?? "horizontal";
    const finalSplitPosition = splitPosition ?? 50;

    if (
      !["horizontal", "vertical"].includes(finalSplitDirection) ||
      typeof finalSplitPosition !== "number" ||
      !Number.isFinite(finalSplitPosition) ||
      finalSplitPosition < 0 ||
      finalSplitPosition > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid dual-tone settings."
      });
    }

    // Save project
    const project = await Project.create({
      user: req.user.userId,
      projectName: projectName?.trim() || "My Room Project",
      imagePreview,
      paintedImage: paintedImage || "",
      wallPoints: finalWallPoints,
      activeColor,
      opacity: finalOpacity,
      wallSelected: finalWallSelected,
      isDualTone: finalIsDualTone,
      secondColor: finalSecondColor,
      splitDirection: finalSplitDirection,
      splitPosition: finalSplitPosition
    });

    return res.status(201).json({
      success: true,
      message: "Project saved successfully!",
      project
    });

  } catch (error) {
    console.error("Save project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save project."
    });
  }
});

// =========================
// GET ALL USER PROJECTS
// GET /api/projects
// =========================

router.get("/", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.user.userId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      projects
    });

  } catch (error) {
    console.error("Fetch projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects."
    });
  }
});

// =========================
// DELETE PROJECT
// DELETE /api/projects/:id
// =========================

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID."
      });
    }

    const project = await Project.findOneAndDelete({
      _id: id,
      user: req.user.userId
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully!"
    });

  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project."
    });
  }
});

module.exports = router;
