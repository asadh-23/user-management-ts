import dotenv from "dotenv";
import User from "../models/User";
import { connectDB } from "../config/db";
dotenv.config();

const seedAdmin = async () => {
  try {
    const { SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } = process.env;

    await connectDB();

    // 2. Admin eppozhum database-il undo ennu check cheyyuka (Duplicate avoid cheyyaan)
    const adminExists = await User.findOne({ email: SUPER_ADMIN_EMAIL });

    if (adminExists) {
      console.log("Admin already exists. No need to seed.");
      process.exit();
    }

    const adminUser = new User({
      fullName: "Asadh Admin",
      email: SUPER_ADMIN_EMAIL,
      phone: '9895670831',
      password: SUPER_ADMIN_PASSWORD,
      role: "admin",
      isVerified: true,
    });

    await adminUser.save();
    console.log("Admin account seeded successfully!");
    
    process.exit();
  } catch (error) {
    console.error("Error seeding admin:", error);
    process.exit(1);
  }
};

seedAdmin();