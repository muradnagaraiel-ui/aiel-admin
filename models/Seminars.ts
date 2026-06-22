import mongoose, { Schema, Document } from "mongoose";

export interface IStudent {
  name: string;

  grammar: number;
  pronunciation: number;

  confidence: number;
  dress: number;
  phonetics: number;
  content: number;
  performance: number;
  questions: number;

  total: number;
}

export interface ISeminar extends Document {
  batchTime: string;

  batchShift: "Morning" | "Noon" | "Afternoon" | "Evening";

  batchStartDate: Date;
  batchEndDate: Date;

  students: IStudent[];
}

const StudentSchema = new Schema<IStudent>(
  {
    name: { type: String, required: true },

    grammar: { type: Number, default: 0 },
    pronunciation: { type: Number, default: 0 },

    confidence: { type: Number, default: 0 },
    dress: { type: Number, default: 0 },
    phonetics: { type: Number, default: 0 },
    content: { type: Number, default: 0 },
    performance: { type: Number, default: 0 },
    questions: { type: Number, default: 0 },

    total: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const SeminarSchema = new Schema<ISeminar>(
  {
    batchTime: {
      type: String,
      required: true,
    },

    batchShift: {
      type: String,
      enum: ["Morning", "Noon", "Afternoon", "Evening"],
      required: true,
    },

    batchStartDate: {
      type: Date,
      required: true,
    },

    batchEndDate: {
      type: Date,
      required: true,
    },

    students: {
      type: [StudentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Seminar ||
  mongoose.model<ISeminar>("Seminar", SeminarSchema);