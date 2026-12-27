
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    projectName: {
      type: String,
      default: "My Room Project",
      trim: true,
      maxlength: 100
    },

    // Original room image
    imagePreview: {
      type: String,
      required: true
    },

    // Painted room image
    paintedImage: {
      type: String,
      default: ""
    },

    wallPoints: [
      {
        x: {
          type: Number,
          required: true
        },
        y: {
          type: Number,
          required: true
        }
      }
    ],

    activeColor: {
      type: String,
      required: true,
      default: "#B8C8B0"
    },

    opacity: {
      type: Number,
      required: true,
      default: 0.55,
      min: 0.1,
      max: 1
    },

    wallSelected: {
      type: Boolean,
      default: false
    },

    // Dual-tone wall settings
    isDualTone: {
      type: Boolean,
      default: false
    },

    secondColor: {
      type: String,
      default: "#D8C3A5"
    },

    splitDirection: {
      type: String,
      enum: ["horizontal", "vertical"],
      default: "horizontal"
    },

    splitPosition: {
      type: Number,
      default: 50,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Project", projectSchema);
