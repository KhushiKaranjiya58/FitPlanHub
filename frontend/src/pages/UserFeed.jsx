import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const UserFeed = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [feed, setFeed] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchFeed();
  }, [user]);

  const fetchFeed = async () => {
    try {
      const response = await axios.get('/api/feed');
      setFeed(response.data.feed || []);
      setStats(response.data.stats || {});
    } catch (error) {
      console.error('Error fetching feed:', error);
      setError('Failed to load your feed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">My Feed</h1>
        <p className="text-gray-600">
          Personalized content from trainers you follow and plans you've subscribed to
        </p>
        {stats && (
          <div className="mt-4 flex gap-6">
            <div className="text-sm">
              <span className="font-medium text-gray-700">Following:</span>{' '}
              <span className="text-primary-600">{stats.followedTrainers} trainers</span>
            </div>
            <div className="text-sm">
              <span className="font-medium text-gray-700">Subscribed:</span>{' '}
              <span className="text-primary-600">{stats.subscribedPlans} plans</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : feed.length === 0 ? (
        <div className="card text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your feed is empty</h2>
          <p className="text-gray-600 mb-6">
            Start following trainers or subscribe to plans to see them here.
          </p>
          <div className="space-x-4">
            <Link to="/" className="btn-primary">
              Browse Plans
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {feed.map((item) => (
            <div key={item._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{item.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <Link
                      to={`/trainer/${item.trainer?._id}`}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {item.trainer?.name || 'Trainer'}
                    </Link>
                    <span>•</span>
                    <span>{item.duration} days</span>
                    <span>•</span>
                    <span className="text-primary-600 font-bold">${item.price}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {item.isSubscribed && (
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      Subscribed
                    </span>
                  )}
                  {item.source === 'followed_trainer' && (
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      From Followed Trainer
                    </span>
                  )}
                </div>
              </div>

              {item.preview && !item.isSubscribed ? (
                <p className="text-gray-500 italic mb-4">Subscribe to view full details</p>
              ) : (
                <p className="text-gray-700 mb-4 line-clamp-3">{item.description}</p>
              )}

              <div className="flex gap-4">
                <button
                  onClick={() => navigate(`/plans/${item._id}`)}
                  className="btn-primary"
                >
                  View Details
                </button>
                <Link
                  to={`/trainer/${item.trainer?._id}`}
                  className="btn-secondary"
                >
                  View Trainer Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserFeed;

