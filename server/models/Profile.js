import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        bio: {
            type: String,
            maxlength: [500, 'Bio cannot exceed 500 characters'],
            default: '',
        },
        avatar: {
            type: String,
            default: 'https://res.cloudinary.com/demo/image/upload/v1/default-avatar.png',
        },
        followers: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Profile',
            },
        ],
        following: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Profile',
            },
        ],
        viewedBy: [
            {
                profile: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Profile',
                },
                viewedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;
