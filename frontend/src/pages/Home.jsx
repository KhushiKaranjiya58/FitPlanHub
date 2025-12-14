import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Home = () => {
  const { user, isTrainer } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, [user]);

  const fetchPlans = async () => {
    try {
      const response = await axios.get('/api/plans', {
        headers: {
          'Accept': 'application/json',
        },
      });
      setPlans(response.data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      if (error.code === 'ECONNREFUSED' || !error.response) {
        console.error('Backend server is not running. Please start the backend server on port 5000.');
      } else if (error.response?.status === 404) {
        console.error('Plans endpoint not found. Check if backend routes are configured correctly.');
      }
      setPlans([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to <span className="text-primary-600">FitPlanHub</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Connect with certified trainers and transform your fitness journey
        </p>
        {!user && (
          <div className="space-x-4">
            <Link to="/signup" className="btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3">
              Login
            </Link>
          </div>
        )}
        {user && !isTrainer && (
          <div className="space-x-4">
            <Link to="/feed" className="btn-primary text-lg px-8 py-3">
              My Feed
            </Link>
            <Link to="/" className="btn-secondary text-lg px-8 py-3">
              Browse Plans
            </Link>
          </div>
        )}
        {isTrainer && (
          <Link
            to="/trainer/dashboard"
            className="btn-primary text-lg px-8 py-3 inline-block"
          >
            Go to Dashboard
          </Link>
        )}
      </div>

      {/* Fitness Plans Section */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Available Fitness Plans
        </h2>
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No fitness plans available yet.</p>
            {isTrainer && (
              <Link
                to="/trainer/dashboard"
                className="text-primary-600 hover:text-primary-700 font-medium mt-4 inline-block"
              >
                Create your first plan →
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div key={plan._id} className="card hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.title}</h3>
                {plan.preview ? (
                  <p className="text-gray-500 mb-4 italic">Subscribe to view full details</p>
                ) : (
                  <p className="text-gray-600 mb-4 line-clamp-3">{plan.description}</p>
                )}
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-bold text-primary-600">
                    ${plan.price}
                  </span>
                  <span className="text-gray-600">{plan.duration} days</span>
                </div>
                <div className="text-sm text-gray-500 mb-4">
                  By {plan.trainer?.name || 'Trainer'}
                </div>
                {plan.hasAccess && (
                  <div className="mb-4">
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      Subscribed
                    </span>
                  </div>
                )}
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

export default Home;

