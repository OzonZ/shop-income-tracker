import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import Navbar from '../components/Navbar';

interface Item {
  id: string;
  name: string;
  price: number;
}

export default function Settings() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingPrice, setEditingPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      if (!auth.currentUser) return;

      const shopDoc = await getDoc(doc(db, 'shops', auth.currentUser.uid));
      if (shopDoc.exists()) {
        setItems(shopDoc.data().items || []);
      }
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newItemName.trim() || !newItemPrice.trim()) {
      alert('Please fill in all fields');
      return;
    }

    const price = parseFloat(newItemPrice);
    if (isNaN(price) || price <= 0) {
      alert('Please enter a valid price');
      return;
    }

    try {
      setSaveLoading(true);
      if (!auth.currentUser) return;

      const newItem: Item = {
        id: Date.now().toString(),
        name: newItemName.trim(),
        price: price
      };

      const updatedItems = [...items, newItem];
      await updateDoc(doc(db, 'shops', auth.currentUser.uid), {
        items: updatedItems
      });

      setItems(updatedItems);
      setNewItemName('');
      setNewItemPrice('');
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Failed to add item');
    } finally {
      setSaveLoading(false);
    }
  };

  const updateItem = async () => {
    if (!editingName.trim() || !editingPrice.trim()) {
      alert('Please fill in all fields');
      return;
    }

    const price = parseFloat(editingPrice);
    if (isNaN(price) || price <= 0) {
      alert('Please enter a valid price');
      return;
    }

    try {
      setSaveLoading(true);
      if (!auth.currentUser) return;

      const updatedItems = items.map((item) =>
        item.id === editingId
          ? { ...item, name: editingName.trim(), price: price }
          : item
      );

      await updateDoc(doc(db, 'shops', auth.currentUser.uid), {
        items: updatedItems
      });

      setItems(updatedItems);
      setEditingId(null);
      setEditingName('');
      setEditingPrice('');
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Failed to update item');
    } finally {
      setSaveLoading(false);
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      setSaveLoading(true);
      if (!auth.currentUser) return;

      const updatedItems = items.filter((item) => item.id !== id);
      await updateDoc(doc(db, 'shops', auth.currentUser.uid), {
        items: updatedItems
      });

      setItems(updatedItems);
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-white"><p className="text-black text-xl">Loading...</p></div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="max-w-4xl mx-auto p-4 sm:p-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-black mb-8">Shop Settings</h2>

        {/* Add New Item Form */}
        <div className="bg-white border-4 border-black rounded-lg p-6 mb-8">
          <h3 className="text-2xl font-bold text-black mb-6">Add New Item</h3>
          <form onSubmit={addItem} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-black font-semibold mb-2">Item Name</label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g., Water, Snack, Coffee"
                  className="w-full px-4 py-3 border-2 border-black rounded-lg bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-black font-semibold mb-2">Price (฿)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="e.g., 10.00"
                  className="w-full px-4 py-3 border-2 border-black rounded-lg bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saveLoading}
              className="w-full bg-black text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-all"
            >
              {saveLoading ? 'Saving...' : 'Add Item'}
            </button>
          </form>
        </div>

        {/* Items List */}
        <div className="bg-white border-4 border-black rounded-lg p-6">
          <h3 className="text-2xl font-bold text-black mb-6">Your Items ({items.length})</h3>

          {items.length > 0 ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="bg-gray-50 border-2 border-black rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {editingId === item.id ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="px-3 py-2 border-2 border-black rounded-lg bg-white text-black"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={editingPrice}
                        onChange={(e) => setEditingPrice(e.target.value)}
                        className="px-3 py-2 border-2 border-black rounded-lg bg-white text-black"
                      />
                    </div>
                  ) : (
                    <div>
                      <p className="text-black font-bold text-lg">{item.name}</p>
                      <p className="text-gray-600">Price: ฿{item.price.toFixed(2)}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {editingId === item.id ? (
                      <>
                        <button
                          onClick={updateItem}
                          disabled={saveLoading}
                          className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="bg-gray-400 text-black font-bold py-2 px-4 rounded-lg hover:bg-gray-500"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingName(item.name);
                            setEditingPrice(item.price.toString());
                          }}
                          className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteItem(item.id)}
                          disabled={saveLoading}
                          className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No items added yet</p>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-black text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/pos')}
            className="flex-1 bg-black text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800"
          >
            Go to POS
          </button>
        </div>
      </div>
    </div>
  );
}
