import mongoose, { Document, Schema } from 'mongoose';

export interface ILand {
  state: string;
  city: string;
  surveyNumber: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface IPersonalDetails {
  name: string;
  phoneNumber: string;
  age: string;
  gender: string;
  state: string;
  city: string;
  surveyNumber: string;
  address: string;
}

export interface IUser extends Document {
  phoneNumber: string;
  password: string;
  personalDetails?: IPersonalDetails;
  lands: ILand[];
  activeLandId: string | null;
  isAuthenticated: boolean;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LandSchema = new Schema<ILand>({
  state: { type: String, required: true },
  city: { type: String, required: true },
  surveyNumber: { type: String, required: true },
  address: { type: String },
  latitude: { 
    type: Number,
    min: -90,
    max: 90,
    validate: {
      validator: function(v: number) {
        return v >= -90 && v <= 90;
      },
      message: 'Latitude must be between -90 and 90 degrees'
    }
  },
  longitude: { 
    type: Number,
    min: -180,
    max: 180,
    validate: {
      validator: function(v: number) {
        return v >= -180 && v <= 180;
      },
      message: 'Longitude must be between -180 and 180 degrees'
    }
  }
}, { _id: true });

const PersonalDetailsSchema = new Schema<IPersonalDetails>({
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  age: { type: String, required: true },
  gender: { type: String, required: true, enum: ['male', 'female', 'other'] },
  state: { type: String, required: true },
  city: { type: String, required: true },
  surveyNumber: { type: String, required: true },
  address: { type: String, required: true }
}, { _id: false });

const UserSchema = new Schema<IUser>({
  phoneNumber: { 
    type: String, 
    required: true, 
    unique: true,
    validate: {
      validator: function(v: string) {
        return /^[0-9]{10}$/.test(v);
      },
      message: 'Phone number must be 10 digits'
    }
  },
  password: { type: String, required: true },
  personalDetails: PersonalDetailsSchema,
  lands: [LandSchema],
  activeLandId: { type: String, default: null },
  isAuthenticated: { type: Boolean, default: false },
  lastUpdated: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Note: unique: true on phoneNumber already creates an index
// No need for separate UserSchema.index({ phoneNumber: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
