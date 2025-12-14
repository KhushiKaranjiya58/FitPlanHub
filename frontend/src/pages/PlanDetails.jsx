import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const PlanDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isTrainer } = useAuth();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPlan();
    if (user) {
      checkSubscription();
    }
  }, [id, user]);

  const fetchPlan = async () => {
    try {
      const response = await axios.get(`/api/plans/${id}`);
      setPlan(response.data);
      setIsSubscribed(response.data.hasAccess || false);
    } catch (error) {
      console.error('Error fetching plan:', error);
      setError('Failed to load plan details');
    } finally {
      setLoading(false);
    }
  };

  const checkSubscription = async () => {
    try {
      const response = await axios.get(`/api/subscriptions/check/${id}`);
      setIsSubscribed(response.data.isSubscribed);
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (isTrainer) {
      setError('Trainers cannot subscribe to plans');
      return;
    }

    setSubscribing(true);
    setError('');

    try {
      const response = await axios.post(`/api/subscriptions/${id}`);
      setIsSubscribed(true);
      // Refresh plan to get full details
      await fetchPlan();
      alert('Successfully subscribed! You now have access to this plan.');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to subscribe to plan');
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Plan not found</h2>
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const hasAccess = plan.hasAccess || isSubscribed || (isTrainer && plan.trainer?._id === user?.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-primary-600 hover:text-primary-700 font-medium"
      >
        ← Back
      </button>

      <div className="card">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{plan.title}</h1>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-sm text-gray-600">
              By <Link to={`/trainer/${plan.trainer?._id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                {plan.trainer?.name || 'Trainer'}
              </Link>
            </div>
            {hasAccess && (
              <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                Subscribed
              </span>
            )}
          </div>
          <div className="flex gap-6 mb-6">
            <div>
              <span className="text-3xl font-bold text-primary-600">${plan.price}</span>
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Duration:</span> {plan.duration} days
            </div>
          </div>
        </div>

        {plan.preview && !hasAccess ? (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Subscribe to View Full Details</h3>
            <p className="text-gray-600 mb-6">
              Get access to the complete plan description and all features by subscribing.
            </p>
            {!user ? (
              <div className="space-x-4">
                <Link to="/login" className="btn-primary">
                  Login to Subscribe
                </Link>
                <Link to="/signup" className="btn-secondary">
                  Create Account
                </Link>
              </div>
            ) : (
              <button
                onClick={handleSubscribe}
                disabled={subscribing}
                className="btn-primary"
              >
                {subscribing ? 'Subscribing...' : `Subscribe for $${plan.price}`}
              </button>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{plan.description}</p>
            </div>

            {!isSubscribed && user && !isTrainer && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={handleSubscribe}
                  disabled={subscribing}
                  className="btn-primary w-full"
                >
                  {subscribing ? 'Subscribing...' : `Subscribe for $${plan.price}`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlanDetails;

