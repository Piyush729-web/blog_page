import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { createBlog, reset, uploadBlogImage } from '../features/blog/blogSlice';
import { getCategories } from '../features/category/categorySlice';

const CreateBlog = () => {
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: '',
        coverImage: '',
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [localError, setLocalError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { categories } = useSelector((state) => state.category);
    const { isLoading, isSuccess, isError, message } = useSelector((state) => state.blog);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        dispatch(getCategories());
        dispatch(reset());
    }, [user, navigate, dispatch]);

    useEffect(() => {
        // Only redirect if we actually submitted a form (not from stale state)
        if (isSuccess && isSubmitting) {
            navigate('/dashboard');
            setIsSubmitting(false);
            dispatch(reset());
        }
    }, [isSuccess, isSubmitting, navigate, dispatch]);

    const onChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setFormData(prev => ({ ...prev, coverImage: '' })); // Clear manual URL
        }
    };

    const handleManualUrlChange = (e) => {
        setFormData(prev => ({ ...prev, coverImage: e.target.value }));
        setSelectedFile(null);
        setPreviewUrl('');
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setLocalError(''); // Clear previous errors

        if (!formData.title || !formData.content || !formData.category) {
            setLocalError('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        let finalCoverImage = formData.coverImage;

        // Upload image if file is selected
        if (selectedFile) {
            try {
                const uploadResult = await dispatch(uploadBlogImage(selectedFile)).unwrap();
                if (uploadResult && uploadResult.url) {
                    finalCoverImage = uploadResult.url;
                }
            } catch (error) {
                setLocalError('Image upload failed. Please try again or use a URL.');
                setIsSubmitting(false);
                return;
            }
        }

        dispatch(createBlog({ ...formData, coverImage: finalCoverImage }));
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Blog</h1>

            <form onSubmit={onSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title *
                    </label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={onChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Enter blog title"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                    </label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={onChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cover Image (optional)
                    </label>

                    <div className="space-y-4">
                        {/* Option 1: File Upload */}
                        <div className="border border-gray-200 rounded-md p-4 bg-gray-50">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Upload Cover Image
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded-full file:border-0
                                    file:text-sm file:font-semibold
                                    file:bg-indigo-50 file:text-indigo-700
                                    hover:file:bg-indigo-100
                                "
                            />
                            {previewUrl && (
                                <div className="mt-2">
                                    <img src={previewUrl} alt="Preview" className="h-40 object-cover rounded-md" />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Content *
                    </label>
                    <ReactQuill
                        theme="snow"
                        value={formData.content}
                        onChange={(value) => setFormData((prev) => ({ ...prev, content: value }))}
                        className="bg-white"
                    />
                </div>

                {/* Error Message */}
                {(isError || localError) && (
                    <div className="rounded-md bg-red-50 p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-red-800">
                                    {localError || message}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Success Message */}
                {isSuccess && (
                    <div className="rounded-md bg-green-50 p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-green-800">
                                    Blog created successfully! Redirecting...
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Publishing...' : 'Publish Blog'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="px-6 py-3 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateBlog;
