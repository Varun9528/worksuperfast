import mongoose, { Schema, model, models } from 'mongoose';

const ComplaintSchema = new Schema({
  userId: { type: String, required: true },
  title: String,
  description: String,
  status: { type: String, default: 'Pending' },
  response: { type: String, default: '' },
  complaintType: { type: String, default: 'General' },
  priority: { type: String, default: 'Medium' },
  assignedTo: { type: String, default: '' }, // Admin ID
  resolvedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default models.Complaint || model('Complaint', ComplaintSchema);