import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getBlogs } from '../features/blog/blogSlice';
import { getCategories } from '../features/category/categorySlice';

const Home = () => {
    const dispatch = useDispatch();
    const { blogs, isLoading } = useSelector((state) => state.blog);
    const { categories } = useSelector((state) => state.category);

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');

    useEffect(() => {
        dispatch(getCategories());
        dispatch(getBlogs({}));
    }, [dispatch]);

    const handleSearch = (e) => {
        e.preventDefault();
        dispatch(getBlogs({ search, category: selectedCategory }));
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Hero Section */}
            <div className="text-center mb-12">
                <h1 className="text-5xl font-bold text-gray-900 mb-4">
                    Welcome to Blog
                </h1>
                <p className="text-xl text-gray-600">
                    Discover stories, thinking, and expertise from writers on any topic.
                </p>
            </div>

            {/* Search and Filter */}
            <div className="mb-8">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="Search blogs..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                    <button
                        type="submit"
                        className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
                    >
                        Search
                    </button>
                </form>
            </div>

            {/* Blogs Grid */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {blogs.map((blog) => (
                        <Link
                            key={blog._id}
                            to={`/blog/${blog._id}`}
                            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
                        >
                            {blog.coverImage && (
                                <img
                                    src={blog.coverImage}
                                    alt={blog.title}
                                    className="w-full h-48 object-cover"
                                />
                            )}
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-indigo-600 font-semibold">
                                        {blog.category?.name}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        {new Date(blog.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <h2 className="text-xl font-bold text-gray-900 mb-2">
                                    {blog.title}
                                </h2>
                                <p className="text-gray-600 text-sm mb-4">
                                    By {blog.author?.name}
                                </p>
                                <div className="flex items-center text-sm text-gray-500">
                                    <span>👍 {blog.likes?.length || 0}</span>
                                    <span className="ml-4">💬 {blog.comments?.length || 0}</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {blogs.length === 0 && !isLoading && (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No blogs found. Be the first to write!</p>
                </div>
            )}
        </div>
    );
};

export default Home;
