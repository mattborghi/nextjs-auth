import mongoose, { Document, Model, Schema } from "mongoose";

// Define the interface for the user document
export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
}

// Define the Mongoose schema
const UserSchema: Schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Use try-catch to handle model creation
let User: Model<IUser>;
try {
  User = mongoose.model<IUser>("User");
} catch {
  User = mongoose.model<IUser>("User", UserSchema);
}

export default User;
