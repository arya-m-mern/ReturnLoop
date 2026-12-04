import 'dotenv/config';
import connectDB from './config/db.js';
import User from './models/User.js';

const createAdmin = async () => {
  try {
    if (
      !process.env.ADMIN_NAME ||
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PASSWORD
    ) {
      throw new Error('Admin environment variables are missing');
    }

    await connectDB();

    let admin = await User.findOne({
      email: process.env.ADMIN_EMAIL.toLowerCase().trim(),
    });

    if (admin) {
      admin.name = process.env.ADMIN_NAME;
      admin.password = process.env.ADMIN_PASSWORD;
      admin.role = 'admin';
      await admin.save();

      console.log('Existing account updated to Admin successfully');
    } else {
      await User.create({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
      });

      console.log('Admin account created successfully');
    }

    process.exit(0);
  } catch (error) {
    console.error('Admin setup failed:', error.message);
    process.exit(1);
  }
};

createAdmin();
