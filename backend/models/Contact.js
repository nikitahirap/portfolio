import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    ip: { type: String, select: false },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export default mongoose.models.Contact || mongoose.model('Contact', contactSchema)
