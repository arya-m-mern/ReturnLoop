import 'dotenv/config';
import connectDB from './config/db.js';
import User from './models/User.js';

const demoUsers = [
  {
    name: 'ReturnLoop Staff',
    email: 'staff@returnloop.demo',
    password: 'Staff@12345',
    role: 'staff',
  },
  {
    name: 'Demo Customer',
    email: 'customer@returnloop.demo',
    password: 'Customer@12345',
    role: 'customer',
  },
];

const createDemoUsers = async () => {
  try {
    await connectDB();

    for (const userData of demoUsers) {
      const existingUser = await User.findOne({
        email: userData.email,
      });

      if (existingUser) {
        console.log(`${userData.role} account already exists`);
        continue;
      }

      await User.create(userData);
      console.log(`${userData.role} account created successfully`);
    }

    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

createDemoUsers();
