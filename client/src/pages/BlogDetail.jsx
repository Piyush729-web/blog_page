import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getBlog, likeBlog, dislikeBlog, addComment, deleteComment, reset } from '../features/blog/blogSlice';

const BlogDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user } = useSelector((state) => state.auth);
    const { blog, isLoading, isError, message } = useSelector((state) => state.blog);

    const handleLike = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        dispatch(likeBlog(id));
    };

    const handleDislike = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        dispatch(dislikeBlog(id));
    };

    const [commentText, setCommentText] = useState('');

    const handleAddComment = (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }
        if (!commentText.trim()) {
            return;
        }
        dispatch(addComment({ id, text: commentText }));
        setCommentText('');
    };

    const handleDeleteComment = (commentId) => {
        if (window.confirm('Are you sure you want to delete this comment?')) {
            dispatch(deleteComment({ blogId: id, commentId }));
        }
    };

    useEffect(() => {
        if (id) {
            dispatch(getBlog(id));
        }

        return () => {
            dispatch(reset());
        };
    }, [id, dispatch]);

    useEffect(() => {
        if (isError) {
            console.error('Error loading blog:', message);
        }
    }, [isError, message]);

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    <p className="mt-4 text-gray-600">Loading blog...</p>
                </div>
            </div>
        );
    }

    if (isError || !blog) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Blog Not Found</h2>
                    <p className="text-gray-600 mb-6">{message || 'The blog you are looking for does not exist.'}</p>
                    <Link
                        to="/"
                        className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 inline-block"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center"
            >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back
            </button>

            {/* Cover Image */}
            {blog.coverImage && (
                <div className="mb-8 rounded-lg overflow-hidden">
                    <img
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-full h-96 object-cover"
                    />
                </div>
            )}

            {/* Blog Header */}
            <div className="mb-8">
                {/* Category and Date */}
                <div className="flex items-center justify-between mb-4">
                    <span className="inline-block bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {blog.category?.name || 'Uncategorized'}
                    </span>
                    <span className="text-gray-500 text-sm">
                        {new Date(blog.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </span>
                </div>

                {/* Title */}
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    {blog.title}
                </h1>

                {/* Author Info */}
                <div className="flex items-center mb-6">
                    <div className="flex items-center">
                        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                            {blog.author?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <Link
                                to={`/profile/${blog.author?._id}`}
                                className="text-gray-900 font-semibold hover:text-indigo-600"
                            >
                                {blog.author?.name}
                            </Link>
                            <p className="text-sm text-gray-500">{blog.author?.email}</p>
                        </div>
                    </div>
                </div>

                {/* Interactive Like/Dislike Buttons */}
                <div className="flex items-center space-x-4 border-t border-b border-gray-200 py-4">
                    <button
                        onClick={handleLike}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${user ? 'hover:bg-green-50' : 'hover:bg-gray-100'
                            } ${user ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                        title={user ? 'Like this blog' : 'Login to like'}
                    >
                        <span className="text-2xl">👍</span>
                        <span className="font-semibold text-gray-700">{blog.likes?.length || 0}</span>
                    </button>

                    <button
                        onClick={handleDislike}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${user ? 'hover:bg-red-50' : 'hover:bg-gray-100'
                            } ${user ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                        title={user ? 'Dislike this blog' : 'Login to dislike'}
                    >
                        <span className="text-2xl">👎</span>
                        <span className="font-semibold text-gray-700">{blog.dislikes?.length || 0}</span>
                    </button>

                    <div className="flex items-center space-x-2 px-4 py-2">
                        <span className="text-xl">💬</span>
                        <span className="text-gray-600">{blog.comments?.length || 0} Comments</span>
                    </div>
                </div>
            </div>

            {/* Blog Content */}
            <div className="prose prose-lg max-w-none mb-12">
                <div
                    className="text-gray-800 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                />
            </div>

            {/* Comments Section */}
            <div className="border-t border-gray-200 pt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Comments ({blog.comments?.length || 0})
                </h2>

                {/* Add Comment Form */}
                {user ? (
                    <form onSubmit={handleAddComment} className="mb-8">
                        <div className="flex items-start space-x-4">
                            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                                <textarea
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    placeholder="Write a comment..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                                    rows="3"
                                />
                                <div className="mt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={!commentText.trim()}
                                        className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                    >
                                        Post Comment
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="bg-gray-50 rounded-lg p-6 text-center mb-8">
                        <p className="text-gray-600 mb-4">Please login to leave a comment</p>
                        <Link
                            to="/login"
                            className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 inline-block"
                        >
                            Login
                        </Link>
                    </div>
                )}

                {/* Comments List */}
                <div className="space-y-6">
                    {blog.comments && blog.comments.length > 0 ? (
                        blog.comments.map((comment) => (
                            <div key={comment._id} className="flex items-start space-x-4">
                                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 font-semibold flex-shrink-0">
                                    {comment.user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 bg-gray-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <span className="font-semibold text-gray-900">
                                                {comment.user?.name}
                                            </span>
                                            <span className="text-sm text-gray-500 ml-2">
                                                {new Date(comment.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </span>
                                        </div>
                                        {user && (user._id === comment.user?._id || user.role === 'admin') && (
                                            <button
                                                onClick={() => handleDeleteComment(comment._id)}
                                                className="text-red-600 hover:text-red-800 text-sm"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-gray-700">{comment.text}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <p>No comments yet. Be the first to comment!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BlogDetail;
