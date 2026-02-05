import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

const initialState = {
    blogs: [],
    blog: null,
    totalPages: 1,
    currentPage: 1,
    total: 0,
    isLoading: false,
    isSuccess: false,
    isError: false,
    message: '',
};

// Get all blogs
export const getBlogs = createAsyncThunk('blog/getAll', async (params, thunkAPI) => {
    try {
        const queryString = new URLSearchParams(params).toString();
        const response = await api.get(`/blogs?${queryString}`);
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Get single blog
export const getBlog = createAsyncThunk('blog/getOne', async (id, thunkAPI) => {
    try {
        const response = await api.get(`/blogs/${id}`);
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Create blog
export const createBlog = createAsyncThunk('blog/create', async (blogData, thunkAPI) => {
    try {
        const response = await api.post('/blogs', blogData);
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Update blog
export const updateBlog = createAsyncThunk('blog/update', async ({ id, blogData }, thunkAPI) => {
    try {
        const response = await api.put(`/blogs/${id}`, blogData);
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Delete blog
export const deleteBlog = createAsyncThunk('blog/delete', async (id, thunkAPI) => {
    try {
        await api.delete(`/blogs/${id}`);
        return id;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Like blog
export const likeBlog = createAsyncThunk('blog/like', async (id, thunkAPI) => {
    try {
        const response = await api.post(`/blogs/${id}/like`);
        return { id, ...response.data };
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Dislike blog
export const dislikeBlog = createAsyncThunk('blog/dislike', async (id, thunkAPI) => {
    try {
        const response = await api.post(`/blogs/${id}/dislike`);
        return { id, ...response.data };
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Add comment
export const addComment = createAsyncThunk('blog/addComment', async ({ id, text }, thunkAPI) => {
    try {
        const response = await api.post(`/blogs/${id}/comment`, { text });
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Upload blog image
export const uploadBlogImage = createAsyncThunk('blog/uploadImage', async (file, thunkAPI) => {
    try {
        const formData = new FormData();
        formData.append('image', file);

        // Uses the generic upload route we saw earlier: /api/upload
        // And specifies the folder query param
        const response = await api.post('/upload?folder=blog-covers', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

// Delete comment
export const deleteComment = createAsyncThunk('blog/deleteComment', async ({ blogId, commentId }, thunkAPI) => {
    try {
        await api.delete(`/blogs/${blogId}/comment/${commentId}`);
        return commentId;
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

const blogSlice = createSlice({
    name: 'blog',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getBlogs.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getBlogs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.blogs = action.payload.blogs;
                state.totalPages = action.payload.totalPages;
                state.currentPage = action.payload.currentPage;
                state.total = action.payload.total;
            })
            .addCase(getBlogs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getBlog.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getBlog.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.blog = action.payload;
            })
            .addCase(getBlog.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createBlog.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createBlog.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.blogs.unshift(action.payload);
            })
            .addCase(createBlog.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(likeBlog.fulfilled, (state, action) => {
                // Update the current blog if viewing detail page
                if (state.blog && state.blog._id === action.payload.id) {
                    state.blog.likes = Array(action.payload.likes).fill(null);
                    state.blog.dislikes = Array(action.payload.dislikes).fill(null);
                }
            })
            .addCase(dislikeBlog.fulfilled, (state, action) => {
                // Update the current blog if viewing detail page
                if (state.blog && state.blog._id === action.payload.id) {
                    state.blog.likes = Array(action.payload.likes).fill(null);
                    state.blog.dislikes = Array(action.payload.dislikes).fill(null);
                }
            })
            .addCase(addComment.fulfilled, (state, action) => {
                // Update comments in current blog
                if (state.blog) {
                    state.blog.comments = action.payload;
                }
            })
            .addCase(deleteComment.fulfilled, (state, action) => {
                // Remove deleted comment from current blog
                if (state.blog && state.blog.comments) {
                    state.blog.comments = state.blog.comments.filter(
                        comment => comment._id !== action.payload
                    );
                }
            });
    },
});

export const { reset } = blogSlice.actions;
export default blogSlice.reducer;
