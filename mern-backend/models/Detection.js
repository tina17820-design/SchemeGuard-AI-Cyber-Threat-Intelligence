const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  input: { type: String, required: true },
  type: { type: String, enum: ['url', 'message', 'job', 'scheme'], required: true },
  result: { type: String, enum: ['GENUINE', 'SUSPICIOUS', 'FAKE'], required: true },
  score: { type: Number, required: true },
  confidence: { type: Number, required: true },
  reasons: [{ type: String }],
  summary: { type: String, required: true },
  bookmarked: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Detection', detectionSchema);
