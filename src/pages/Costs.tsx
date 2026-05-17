import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { navigateWithTransition } from '../lib/viewTransition';
import {
  type Ingredient,
  type ProductItem,
  calculateRecipeCost,
  ingredientUnitCost,
  profitMarginPercent,
} from '../lib/cost';

type CostsTab = 'expenses' | 'calculator';

const UNIT_OPTIONS = [
  { value: 'g', label: 'กรัม (g)' },
  { value: 'kg', label: 'กิโลกรัม (kg)' },
  { value: 'ml', label: 'มิลลิลิตร (ml)' },
  { value: 'L', label: 'ลิตร (L)' },
  { value: 'ชิ้น', label: 'ชิ้น' },
];

export default function Costs() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [items, setItems] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [tab, setTab] = useState<CostsTab>('expenses');

  const [ingName, setIngName] = useState('');
  const [ingPrice, setIngPrice] = useState('');
  const [ingQty, setIngQty] = useState('');
  const [ingUnit, setIngUnit] = useState('g');

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [recipeIngId, setRecipeIngId] = useState('');
  const [recipeAmount, setRecipeAmount] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const itemId = searchParams.get('itemId');
    if (itemId && items.some((i) => i.id === itemId)) {
      setSelectedItemId(itemId);
      setTab('calculator');
    }
  }, [searchParams, items]);

  const loadData = async () => {
    try {
      if (!auth.currentUser) return;
      const shopDoc = await getDoc(doc(db, 'shops', auth.currentUser.uid));
      if (shopDoc.exists()) {
        const data = shopDoc.data();
        setItems(data.items || []);
        setIngredients(data.ingredients || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalIngredientSpend = useMemo(
    () => ingredients.reduce((sum, ing) => sum + ing.price, 0),
    [ingredients]
  );

  const itemsWithRecipe = useMemo(
    () => items.filter((i) => i.recipe && i.recipe.length > 0).length,
    [items]
  );

  const addIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingName.trim() || !ingPrice || !ingQty) {
      alert('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    const price = parseFloat(ingPrice);
    const qty = parseFloat(ingQty);
    if (isNaN(price) || isNaN(qty) || price <= 0 || qty <= 0) {
      alert('กรุณาใส่ตัวเลขที่ถูกต้อง');
      return;
    }

    try {
      setSaveLoading(true);
      const newIng: Ingredient = {
        id: Date.now().toString(),
        name: ingName.trim(),
        price,
        quantity: qty,
        unit: ingUnit,
      };

      const updated = [...ingredients, newIng];
      await updateDoc(doc(db, 'shops', auth.currentUser!.uid), { ingredients: updated });
      setIngredients(updated);
      setIngName('');
      setIngPrice('');
      setIngQty('');
      setIngUnit('g');
    } catch (error) {
      console.error(error);
      alert('เพิ่มวัตถุดิบไม่สำเร็จ');
    } finally {
      setSaveLoading(false);
    }
  };

  const deleteIngredient = async (id: string) => {
    if (!window.confirm('ลบวัตถุดิบนี้?')) return;
    try {
      setSaveLoading(true);
      const updated = ingredients.filter((i) => i.id !== id);
      await updateDoc(doc(db, 'shops', auth.currentUser!.uid), { ingredients: updated });
      setIngredients(updated);
    } catch (error) {
      console.error(error);
      alert('ลบไม่สำเร็จ');
    } finally {
      setSaveLoading(false);
    }
  };

  const addRecipeItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || !recipeIngId || !recipeAmount) {
      alert('กรุณาเลือกวัตถุดิบและใส่ปริมาณ');
      return;
    }

    const amount = parseFloat(recipeAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('กรุณาใส่ปริมาณที่ถูกต้อง');
      return;
    }

    try {
      setSaveLoading(true);
      const updatedItems = items.map((item) => {
        if (item.id === selectedItemId) {
          const currentRecipe = item.recipe || [];
          return {
            ...item,
            recipe: [...currentRecipe, { ingredientId: recipeIngId, amountUsed: amount }],
          };
        }
        return item;
      });

      await updateDoc(doc(db, 'shops', auth.currentUser!.uid), { items: updatedItems });
      setItems(updatedItems);
      setRecipeIngId('');
      setRecipeAmount('');
    } catch (error) {
      console.error(error);
      alert('เพิ่มส่วนผสมไม่สำเร็จ');
    } finally {
      setSaveLoading(false);
    }
  };

  const removeRecipeItem = async (itemId: string, index: number) => {
    try {
      setSaveLoading(true);
      const updatedItems = items.map((item) => {
        if (item.id === itemId && item.recipe) {
          const newRecipe = [...item.recipe];
          newRecipe.splice(index, 1);
          return { ...item, recipe: newRecipe };
        }
        return item;
      });

      await updateDoc(doc(db, 'shops', auth.currentUser!.uid), { items: updatedItems });
      setItems(updatedItems);
    } catch (error) {
      console.error(error);
    } finally {
      setSaveLoading(false);
    }
  };

  const selectedItem = items.find((i) => i.id === selectedItemId);
  const costPer1 = selectedItem ? calculateRecipeCost(selectedItem.recipe, ingredients) : 0;
  const profitPer1 = selectedItem ? selectedItem.price - costPer1 : 0;
  const marginPct = selectedItem ? profitMarginPercent(selectedItem.price, costPer1) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-neutral-600 font-medium">กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <>
      {/* Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="cost-stat-card">
          <p className="stat-label">รายจ่ายวัตถุดิบรวม</p>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums text-rose-600 mt-1">
            ฿{totalIngredientSpend.toFixed(2)}
          </p>
          <p className="stat-meta">{ingredients.length} รายการ</p>
        </div>
        <div className="cost-stat-card">
          <p className="stat-label">สินค้าที่ตั้งสูตรแล้ว</p>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums text-rose-700 mt-1">
            {itemsWithRecipe}/{items.length}
          </p>
          <p className="stat-meta">ชิ้น</p>
        </div>
        <div className="cost-stat-card">
          <p className="stat-label">วัตถุดิบในระบบ</p>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums text-neutral-800 mt-1">
            {ingredients.length}
          </p>
          <p className="stat-meta">พร้อมใช้ในสูตร</p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => setTab('expenses')}
          className={tab === 'expenses' ? 'cost-tab cost-tab-active' : 'cost-tab'}
        >
          รายจ่ายวัตถุดิบ
        </button>
        <button
          type="button"
          onClick={() => setTab('calculator')}
          className={tab === 'calculator' ? 'cost-tab cost-tab-active' : 'cost-tab'}
        >
          คำนวณต้นทุนสินค้า
        </button>
      </div>

      {tab === 'expenses' && (
        <section className="space-y-6">
          <div className="content-panel">
            <h2 className="section-title">เพิ่มรายจ่ายวัตถุดิบ</h2>
            <p className="text-sm text-neutral-600 mb-5">
              บันทึกราคาที่ซื้อมาและปริมาณทั้งหมด ระบบจะคำนวณต้นทุนต่อหน่วยให้อัตโนมัติ
            </p>

            <form onSubmit={addIngredient} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4">
                <label className="stat-label block mb-1.5">ชื่อวัตถุดิบ</label>
                <input
                  type="text"
                  value={ingName}
                  onChange={(e) => setIngName(e.target.value)}
                  placeholder="เช่น น้ำตาลทราย"
                  className="input-field-costs"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="stat-label block mb-1.5">ราคาที่ซื้อ (฿)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={ingPrice}
                  onChange={(e) => setIngPrice(e.target.value)}
                  placeholder="0"
                  className="input-field-costs"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="stat-label block mb-1.5">ปริมาณทั้งหมด</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={ingQty}
                  onChange={(e) => setIngQty(e.target.value)}
                  placeholder="0"
                  className="input-field-costs"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="stat-label block mb-1.5">หน่วย</label>
                <select
                  value={ingUnit}
                  onChange={(e) => setIngUnit(e.target.value)}
                  className="input-field-costs"
                >
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-2 flex items-end">
                <button type="submit" disabled={saveLoading} className="btn-cta-rose w-full">
                  {saveLoading ? 'กำลังบันทึก...' : 'เพิ่ม'}
                </button>
              </div>
            </form>
          </div>

          <div className="content-panel">
            <h2 className="section-title">รายการวัตถุดิบ</h2>
            {ingredients.length > 0 ? (
              <div className="sales-table-scroll overflow-x-auto -mx-1 mt-2">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ชื่อ</th>
                      <th>ราคาซื้อ</th>
                      <th>ปริมาณ</th>
                      <th>ต้นทุนต่อหน่วย</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingredients.map((ing) => (
                      <tr key={ing.id}>
                        <td className="font-semibold">{ing.name}</td>
                        <td className="tabular-nums">฿{ing.price.toFixed(2)}</td>
                        <td>
                          {ing.quantity} {ing.unit}
                        </td>
                        <td className="font-bold text-rose-600 tabular-nums">
                          ฿{ingredientUnitCost(ing).toFixed(4)} / {ing.unit}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => deleteIngredient(ing.id)}
                            className="btn-danger text-sm font-semibold"
                          >
                            ลบ
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-neutral-600 py-8 text-center">
                ยังไม่มีวัตถุดิบ — เพิ่มรายจ่ายด้านบนเพื่อเริ่มคำนวณต้นทุน
              </p>
            )}
          </div>
        </section>
      )}

      {tab === 'calculator' && (
        <section className="space-y-6">
          {items.length === 0 ? (
            <div className="content-panel text-center py-12">
              <p className="text-neutral-700 font-semibold text-lg mb-2">ยังไม่มีสินค้า</p>
              <p className="text-neutral-500 mb-6">เพิ่มสินค้าที่หน้าตั้งค่าก่อน แล้วกลับมาตั้งสูตรต้นทุน</p>
              <button
                type="button"
                onClick={() => navigateWithTransition(navigate, '/settings')}
                className="btn-cta-rose max-w-xs mx-auto"
              >
                ไปหน้าตั้งค่าสินค้า
              </button>
            </div>
          ) : ingredients.length === 0 ? (
            <div className="content-panel text-center py-12">
              <p className="text-neutral-700 font-semibold text-lg mb-2">ยังไม่มีวัตถุดิบ</p>
              <p className="text-neutral-500 mb-6">บันทึกรายจ่ายวัตถุดิบก่อน แล้วค่อยตั้งสูตร</p>
              <button type="button" onClick={() => setTab('expenses')} className="btn-cta-rose max-w-xs mx-auto">
                ไปบันทึกรายจ่าย
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Product picker */}
              <div className="xl:col-span-4 content-panel">
                <h2 className="section-title text-base">เลือกสินค้า</h2>
                <div className="space-y-2 max-h-[min(60vh,520px)] overflow-y-auto pr-1">
                  {items.map((item) => {
                    const cost = calculateRecipeCost(item.recipe, ingredients);
                    const hasRecipe = Boolean(item.recipe?.length);
                    const active = selectedItemId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedItemId(item.id)}
                        className={`cost-product-btn ${active ? 'cost-product-btn-active' : ''}`}
                      >
                        <p className="font-bold">{item.name}</p>
                        <p className={`text-sm mt-0.5 ${active ? 'text-white/85' : 'text-neutral-500'}`}>
                          ขาย ฿{item.price}
                          {hasRecipe ? ` · ต้นทุน ฿${cost.toFixed(2)}` : ' · ยังไม่มีสูตร'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recipe & results */}
              <div className="xl:col-span-8 space-y-4">
                {selectedItem ? (
                  <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="cost-stat-card">
                        <p className="stat-label">ราคาขาย</p>
                        <p className="text-xl font-bold tabular-nums text-neutral-900 mt-1">
                          ฿{selectedItem.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="cost-stat-card">
                        <p className="stat-label">ต้นทุน/ชิ้น</p>
                        <p className="text-xl font-bold tabular-nums text-rose-600 mt-1">
                          ฿{costPer1.toFixed(2)}
                        </p>
                      </div>
                      <div
                        className={profitPer1 >= 0 ? 'cost-stat-card-profit' : 'cost-stat-card-loss'}
                      >
                        <p className="stat-label">กำไร/ชิ้น</p>
                        <p
                          className={`text-xl font-bold tabular-nums mt-1 ${
                            profitPer1 >= 0 ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          ฿{profitPer1.toFixed(2)}
                        </p>
                      </div>
                      <div className="cost-stat-card">
                        <p className="stat-label">กำไร %</p>
                        <p
                          className={`text-xl font-bold tabular-nums mt-1 ${
                            marginPct >= 0 ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {marginPct.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <div className="content-panel">
                      <h3 className="font-bold text-lg text-neutral-900 mb-1">
                        สูตร — {selectedItem.name}
                      </h3>
                      <p className="text-sm text-neutral-500 mb-4">ปริมาณที่ใช้ต่อ 1 ชิ้นที่ขาย</p>

                      <form
                        onSubmit={addRecipeItem}
                        className="flex flex-col sm:flex-row gap-3 mb-4"
                      >
                        <select
                          value={recipeIngId}
                          onChange={(e) => setRecipeIngId(e.target.value)}
                          className="input-field-costs flex-1"
                        >
                          <option value="">— เลือกวัตถุดิบ —</option>
                          {ingredients.map((ing) => (
                            <option key={ing.id} value={ing.id}>
                              {ing.name} (฿{ingredientUnitCost(ing).toFixed(2)}/{ing.unit})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={recipeAmount}
                          onChange={(e) => setRecipeAmount(e.target.value)}
                          placeholder="ปริมาณ"
                          className="input-field-costs sm:w-32"
                        />
                        <button type="submit" disabled={saveLoading} className="btn-cta-rose sm:w-auto shrink-0">
                          เพิ่มในสูตร
                        </button>
                      </form>

                      <div className="sales-table-scroll overflow-x-auto -mx-1">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>วัตถุดิบ</th>
                              <th>ใช้ต่อชิ้น</th>
                              <th>ต้นทุน</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedItem.recipe?.map((ri, idx) => {
                              const ing = ingredients.find((i) => i.id === ri.ingredientId);
                              if (!ing) return null;
                              const lineCost = ingredientUnitCost(ing) * ri.amountUsed;
                              return (
                                <tr key={idx}>
                                  <td className="font-semibold">{ing.name}</td>
                                  <td>
                                    {ri.amountUsed} {ing.unit}
                                  </td>
                                  <td className="font-bold text-rose-600 tabular-nums">
                                    ฿{lineCost.toFixed(2)}
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      onClick={() => removeRecipeItem(selectedItem.id, idx)}
                                      className="btn-danger text-sm font-semibold"
                                    >
                                      ลบ
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                            {(!selectedItem.recipe || selectedItem.recipe.length === 0) && (
                              <tr>
                                <td colSpan={4} className="text-center py-6 text-neutral-500">
                                  ยังไม่มีส่วนผสม — เลือกวัตถุดิบด้านบน
                                </td>
                              </tr>
                            )}
                          </tbody>
                          {selectedItem.recipe && selectedItem.recipe.length > 0 && (
                            <tfoot>
                              <tr className="border-t-2 border-rose-200 bg-rose-50/50">
                                <td colSpan={2} className="py-3 px-2 font-bold text-right">
                                  ต้นทุนรวมต่อชิ้น
                                </td>
                                <td colSpan={2} className="py-3 px-2 font-bold text-rose-600 text-lg tabular-nums">
                                  ฿{costPer1.toFixed(2)}
                                </td>
                              </tr>
                            </tfoot>
                          )}
                        </table>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="content-panel flex items-center justify-center min-h-[280px] border-2 border-dashed border-rose-200 bg-rose-50/30">
                    <p className="text-neutral-500 font-medium">เลือกสินค้าทางซ้ายเพื่อตั้งสูตรและดูต้นทุน</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}
