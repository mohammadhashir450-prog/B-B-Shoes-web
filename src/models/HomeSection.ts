import mongoose, { Document, Schema } from 'mongoose';

export interface IHomeSection extends Document {
  sectionKey: string;
  imageUrl: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const HomeSectionSchema = new Schema<IHomeSection>(
  {
    sectionKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    updatedBy: {
      type: String,
      default: 'admin-panel',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

HomeSectionSchema.index({ sectionKey: 1 }, { unique: true });

export default mongoose.models.HomeSection || mongoose.model<IHomeSection>('HomeSection', HomeSectionSchema);
