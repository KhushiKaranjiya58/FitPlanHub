import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const TrainerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [trainer, setTrainer] = useState(null);
  const [plans, setPlans] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTrainerProfile();
    if (user) {
      checkFollowStatus();
    }
  }, [id, user]);

  const fetchTrainerProfile = async () => {
    try {
      // Fetch trainer info
      const trainerResponse = await axios.get(`/api/auth/user/${id}`);
      setTrainer(trainerResponse.data.user);

      // Fetch trainer's plans
      const plansResponse = await axios.get(`/api/plans/trainer/${id}`);
      setPlans(plansResponse.data || []);
    } catch (error) {
      console.error('Error fetching trainer profile:', error);
      setError('Failed to load trainer profile');
    } finally {
      setLoading(false);
    }
  };

  const checkFollowStatus = async () => {
    try {
      const response = await axios.get(`/api/follow/check/${id}`);
      setIsFollowing(response.data.isFollowing);
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setFollowing(true);
    setError('');

    try {
      if (isFollowing) {
        await axios.delete(`/api/follow/${id}`);
        setIsFollowing(false);
      } else {
        await axios.post(`/api/follow/${id}`);
        setIsFollowing(true);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update follow status');
    } finally {
      setFollowing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Trainer not found</h2>
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = user && user.id && trainer.id && user.id.toString() === trainer.id.toString();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-primary-600 hover:text-primary-700 font-medium"
      >
        ← Back
      </button>

      <div className="card mb-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{trainer.name}</h1>
            <p className="text-gray-600">{trainer.email}</p>
            <span className="inline-block mt-2 bg-primary-100 text-primary-800 text-sm px-3 py-1 rounded">
              Certified Trainer
            </span>
          </div>
          {!isOwnProfile && user && user.role !== 'trainer' && (
            <button
              onClick={handleFollow}
              disabled={following}
              className={`${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
            >
              {following
                ? '...'
                : isFollowing
                ? 'Unfollow'
                : 'Follow'}
            </button>
          )}
          {isOwnProfile && (
            <Link to="/trainer/dashboard" className="btn-primary">
              My Dashboard
            </Link>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Fitness Plans</h2>
        {plans.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600">This trainer hasn't created any plans yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div key={plan._id} className="card hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-3">{plan.description}</p>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-bold text-primary-600">
                    ${plan.price}
                  </span>
                  <span className="text-gray-600">{plan.duration} days</span>
                </div>
                <button
                  onClick={() => navigate(`/plans/${plan._id}`)}
                  className="btn-primary w-full"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerProfile;

