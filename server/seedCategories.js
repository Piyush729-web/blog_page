import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from './models/Category.js';
import User from './models/User.js';

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        process.exit(1);
    }
};

const defaultCategories = [
    {
        name: 'Technology',
        description: 'Articles about technology, programming, and software development',
    },
    {
        name: 'Sports',
        description: 'Sports news, updates, and analysis',
    },
    {
        name: 'Entertainment',
        description: 'Movies, music, TV shows, and celebrity news',
    },
    {
        name: 'Education',
        description: 'Educational content, tutorials, and learning resources',
    },
    {
        name: 'Health & Fitness',
        description: 'Health tips, fitness routines, and wellness advice',
    },
    {
        name: 'Travel',
        description: 'Travel guides, tips, and destination reviews',
    },
    {
        name: 'Food & Cooking',
        description: 'Recipes, cooking tips, and food reviews',
    },
    {
        name: 'Business',
        description: 'Business news, entrepreneurship, and career advice',
    },
    {
        name: 'Lifestyle',
        description: 'Fashion, home decor, and lifestyle tips',
    },
    {
        name: 'Science',
        description: 'Scientific discoveries, research, and innovations',
    },
];

const seedCategories = async () => {
    try {
        await connectDB();

        // Find or create a system admin user for category creation
        let systemUser = await User.findOne({ email: 'system@admin.com' });

        if (!systemUser) {
            console.log('Creating system admin user...');
            systemUser = await User.create({
                name: 'System Admin',
                email: 'system@admin.com',
                password: 'SystemAdmin123!',
                isAdmin: true,
            });
        }

        // Check existing categories
        const existingCategories = await Category.find();
        console.log(`\n📊 Found ${existingCategories.length} existing categories`);

        // Add only new categories
        let addedCount = 0;
        for (const categoryData of defaultCategories) {
            const exists = await Category.findOne({ name: categoryData.name });

            if (!exists) {
                await Category.create({
                    ...categoryData,
                    createdBy: systemUser._id,
                });
                console.log(`✅ Added: ${categoryData.name}`);
                addedCount++;
            } else {
                console.log(`⏭️  Skipped (already exists): ${categoryData.name}`);
            }
        }

        console.log(`\n✨ Seed completed! Added ${addedCount} new categories.`);
        console.log(`📊 Total categories in database: ${existingCategories.length + addedCount}`);

        process.exit(0);
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        process.exit(1);
    }
};

seedCategories();
