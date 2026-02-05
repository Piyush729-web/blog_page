import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import blogReducer from '../features/blog/blogSlice';
import categoryReducer from '../features/category/categorySlice';
import profileReducer from '../features/profile/profileSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        blog: blogReducer,
        category: categoryReducer,
        profile: profileReducer,
    },
});
