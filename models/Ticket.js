import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    status: {
      type: String,
      enum: ["open", "in progress", "closed"],
      default: "open",
    },

    comments: [{
      author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      authorName: { type: String, required: true },
      message: { type: String, required: true, trim: true, maxlength: 2000 },
      createdAt: { type: Date, default: Date.now },
    }],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

ticketSchema.index({ createdBy: 1, createdAt: -1 });

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;