
const mongoose = require("mongoose");

const colorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    hexCode: {
      type: String,
      required: true,
      uppercase: true,
      match: /^#[0-9A-F]{6}$/
    },

    brand: {
      type: String,
      default: "ColorNest",
      trim: true
    },

    finishes: {
      type: [String],
      default: ["Matte", "Glossy"]
    },

    categories: {
      type: [String],
      default: []
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Color", colorSchema);
