import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { getParentEvents, deleteParentEvent, resolveImageUrl } from '../../services/api';

const ADMIN_FALLBACK = import.meta.env.VITE_ADMIN_PATH || '/admin';

const ParentEventsManage = ({ basePath = ADMIN_FALLBACK }) => {
  const [parentEvents, setParentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchParentEvents();
  }, []);

  const fetchParentEvents = async () => {
    try {
      const response = await getParentEvents();
      if (response.success) {
        setParentEvents(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch parent events');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this parent event?')) {
      try {
        const response = await deleteParentEvent(id);
        if (response.success) {
          fetchParentEvents();
        } else {
          alert(response.message || 'Failed to delete parent event');
        }
      } catch (err) {
        alert(err.message || 'Error deleting parent event');
      }
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Parent Events</h1>
        <Link
          to={`${basePath}/parent-events/add`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <Plus size={20} />
          Add Parent Event
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-sm font-medium text-gray-500">Image</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500">Title</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500">Slug</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {parentEvents.map((pe) => (
                <tr key={pe.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    {pe.image ? (
                      <img src={resolveImageUrl(pe.image)} alt={pe.title} className="w-16 h-16 object-cover rounded" />
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 flex items-center justify-center rounded text-xs text-gray-500">No Image</div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium">{pe.title}</td>
                  <td className="px-6 py-4 text-gray-500">{pe.slug}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => navigate(`${basePath}/parent-events/edit/${pe.id}`)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(pe.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {parentEvents.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    No parent events found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ParentEventsManage;
