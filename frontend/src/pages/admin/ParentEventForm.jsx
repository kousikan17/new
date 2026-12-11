import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getParentEvent, createParentEvent, updateParentEvent, uploadImage } from '../../services/api';

const ADMIN_FALLBACK = import.meta.env.VITE_ADMIN_PATH || '/admin';

const ParentEventForm = ({ basePath = ADMIN_FALLBACK }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    image: '',
  });
  
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (isEdit) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const response = await getParentEvent(id);
      if (response.success && response.data) {
        setFormData({
          title: response.data.title || '',
          slug: response.data.slug || '',
          image: response.data.image || '',
        });
        if (response.data.image) {
          setImagePreview(response.data.image);
        }
      } else {
        setError(response.message || 'Failed to fetch parent event details');
      }
    } catch (err) {
      setError(err.message || 'Error fetching parent event');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'title' && !isEdit
        ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') }
        : {}),
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!ALLOWED_TYPES.includes(file.type) || file.size > 5 * 1024 * 1024) {
        setError("Image must be JPG, PNG, or WEBP and smaller than 5 MB.");
        return;
      }
      setError(null);
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      let imageUrl = formData.image;

      if (imageFile) {
        const uploadResponse = await uploadImage(imageFile, 'events');
        if (uploadResponse.success) {
          imageUrl = uploadResponse.data.url;
        } else {
          throw new Error(uploadResponse.message || 'Failed to upload image');
        }
      }

      const dataToSubmit = {
        ...formData,
        image: imageUrl,
      };

      let response;
      if (isEdit) {
        response = await updateParentEvent(id, dataToSubmit);
      } else {
        response = await createParentEvent(dataToSubmit);
      }

      if (response.success) {
        navigate(`${basePath}/parent-events`);
      } else {
        setError(response.message || 'Failed to save parent event');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">{isEdit ? 'Edit Parent Event' : 'Add Parent Event'}</h1>
      
      {error && (
        <div className="bg-red-50 text-red-500 p-4 rounded border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Parent Event Name *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Slug *
          </label>
          <input
            type="text"
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Parent Event Image
          </label>
          <div className="mt-1 flex items-center space-x-4">
            <div className="flex-shrink-0">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-md border" />
              ) : (
                <div className="h-32 w-32 bg-gray-100 rounded-md border flex items-center justify-center text-gray-400">
                  No image
                </div>
              )}
            </div>
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate(`${basePath}/parent-events`)}
            className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Parent Event'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ParentEventForm;
