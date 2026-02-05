import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMyProfile, reset } from '../features/profile/profileSlice';

const Profile = () => {
    const dispatch = useDispatch();
    const { profile, isLoading } = useSelector((state) => state.profile);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        dispatch(getMyProfile());

        return () => {
            dispatch(reset());
        };
    }, [dispatch]);

    if (isLoading && !profile) {
        return <div className="text-center py-20">Loading...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">My Profile</h1>

            <div className="bg-white shadow rounded-lg p-6 md:p-8 max-w-md mx-auto">
                <div className="flex flex-col items-center">
                    <div className="w-48 h-48 rounded-full overflow-hidden mb-6 border-4 border-gray-100 shadow-sm relative group">
                        <img
                            src={profile?.avatar || 'https://res.cloudinary.com/demo/image/upload/v1/default-avatar.png'}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <p className="text-gray-900 text-lg font-medium mb-2">
                        {user?.name || 'User'}
                    </p>
                    <p className="text-gray-500 text-sm">
                        {user?.email}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Profile;
