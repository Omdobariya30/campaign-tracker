import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPost extends Document {
  campaign_id: mongoose.Types.ObjectId;
  platform: string;
  creator_name: string;
  post_link: string;
  caption: string;
  likes: number;
  comments: number;
  views: number;
  engagement_rate: number;
  date_added: Date;
  last_updated: Date;
}

const PostSchema = new Schema<IPost>({
  campaign_id: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
  platform: { type: String, default: 'Instagram' },
  creator_name: { type: String, default: 'Unknown' },
  post_link: { type: String, unique: true, required: true },
  caption: { type: String, default: '' },
  likes: { type: Number, default: 0 },
  comments: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  engagement_rate: { type: Number, default: 0 },
  date_added: { type: Date, default: Date.now },
  last_updated: { type: Date, default: Date.now },
});

export const Post: Model<IPost> = mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema);
