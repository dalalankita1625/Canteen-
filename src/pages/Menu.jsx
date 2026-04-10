import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Plus, Search } from 'lucide-react';
import { apiGetFood } from '../services/api';

const placeholderImg =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=60';

const formatCategory = (c) =>
  typeof c === 'string' && c.length
    ? c.charAt(0).toUpperCase() + c.slice(1)
    : 'Other';

const Menu = () => {
  const { addToCart, loading: cartBusy } = useCart();
  const [menuItems, setMenuItems] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingMenu(true);
      setLoadError(null);
      try {
        const raw = await apiGetFood();
        if (cancelled) return;
        const mapped = raw.map((f) => ({
          id: f._id,
          _id: f._id,
          name: f.name,
          description: f.description || '',
          price: f.price,
          category: formatCategory(f.category),
          image: f.image || placeholderImg,
        }));
        setMenuItems(mapped);
      } catch (e) {
        if (!cancelled) setLoadError(e.message || 'Could not load menu');
      } finally {
        if (!cancelled) setLoadingMenu(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = ['all', ...new Set(menuItems.map((item) => item.category))];

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loadingMenu) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-gray-600">
        Loading menu…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-red-600">{loadError}</p>
        <p className="mt-2 text-sm text-gray-600">
          Make sure the API is running and MongoDB is configured. Run{' '}
          <code className="bg-gray-100 px-1 rounded">npm run seed</code> to add
          sample dishes.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Menu</h1>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-md whitespace-nowrap ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
          >
            <div className="relative h-48">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded-md text-sm">
                ₹{item.price}
              </div>
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {item.name}
                  </h3>
                  <p className="text-sm text-gray-500">{item.category}</p>
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                {item.description}
              </p>
              <button
                type="button"
                disabled={cartBusy}
                onClick={() => addToCart(item)}
                className="mt-4 w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No items found. Run <code className="bg-gray-100 px-1 rounded">npm run seed</code> if the database is empty.
          </p>
        </div>
      )}
    </div>
  );
};

export default Menu;
