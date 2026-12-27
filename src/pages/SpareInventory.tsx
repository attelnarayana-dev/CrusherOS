import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import SpareActions from "../components/SpareActions";

function SpareInventory() {
  const [items, setItems] = useState<any[]>([]);

  const [itemName, setItemName] = useState("");

  const [size, setSize] = useState("");

  const [quantity, setQuantity] = useState("");

  const [unit, setUnit] = useState("Nos");

  const [category, setCategory] = useState("Mechanical");

  const [filterCategory, setFilterCategory] = useState("All");

  const [selectedItem, setSelectedItem] = useState("");

  const [usedQuantity, setUsedQuantity] = useState("");

  const [reason, setReason] = useState("");

  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    const { data, error } = await supabase

      .from("spare_items")

      .select("*")

      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);

      return;
    }

    setItems(data || []);
  }

  const filteredItems =
    filterCategory === "All"
      ? items
      : items.filter((item) => item.category === filterCategory);

  async function addItem() {
    const { error } = await supabase

      .from("spare_items")

      .insert({
        item_name: itemName,

        size: size,

        quantity: Number(quantity),

        unit: unit,

        category: category,
      });

    if (error) {
      alert(error.message);

      return;
    }

    alert("Item Added Successfully");

    setItemName("");

    setSize("");

    setQuantity("");

    setUnit("Nos");

    setCategory("Mechanical");

    loadItems();
  }

  async function useItem() {
    const item = items.find((i) => i.id === selectedItem);

    if (!item) {
      alert("Select Item");

      return;
    }

    const used = Number(usedQuantity);

    if (used > Number(item.quantity)) {
      alert("Stock not available");

      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Login required");
      return;
    }
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("organization_id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile?.organization_id) {
      alert("Organization not found");
      return;
    }

    const { error: usageError } = await supabase.from("spare_usage").insert({
      organization_id: profile.organization_id,
      item_name: item.item_name,
      used_quantity: used,
      reason: reason,
    });

    if (usageError) {
      alert(usageError.message);

      return;
    }

    const remaining = Number(item.quantity) - used;

    const { error: updateError } = await supabase

      .from("spare_items")

      .update({
        quantity: remaining,
      })

      .eq(
        "id",

        item.id,
      );

    if (updateError) {
      alert(updateError.message);

      return;
    }

    alert("Stock Updated");

    setSelectedItem("");

    setUsedQuantity("");

    setReason("");

    loadItems();
  }
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Spare Inventory</h1>

      {/* ADD ITEM */}

      <div className="mt-6 bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">Add Spare Item</h2>

        <input
          className="border p-3 w-full mb-3 rounded"

          placeholder="Item Name"

          value={itemName}

          onChange={(e) => setItemName(e.target.value)}
        />

        <input
          className="border p-3 w-full mb-3 rounded"

          placeholder="Size"

          value={size}

          onChange={(e) => setSize(e.target.value)}
        />

        <input
          className="border p-3 w-full mb-3 rounded"

          placeholder="Quantity"

          value={quantity}

          onChange={(e) => setQuantity(e.target.value)}
        />

        <select
          className="border p-3 w-full mb-3 rounded"

          value={unit}

          onChange={(e) => setUnit(e.target.value)}
        >
          <option value="Nos">Nos</option>

          <option value="Mtr">Mtr</option>

          <option value="Liters">Liters</option>

          <option value="Kg">Kg</option>

          <option value="Ton">Ton</option>

          <option value="Set">Set</option>

          <option value="Box">Box</option>
        </select>

        <select
          className="border p-3 w-full mb-3 rounded"

          value={category}

          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Mechanical">Mechanical</option>

          <option value="Electrical">Electrical</option>

          <option value="Hydraulic">Hydraulic</option>

          <option value="Other">Other</option>
        </select>

        <button
          onClick={addItem}

          className="bg-orange-500 text-white px-5 py-3 rounded-xl"
        >
          Save Item
        </button>
      </div>

      {/* USE ITEM */}

      <div className="mt-6 bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">Use Spare Item</h2>

        <select
          className="border p-3 w-full mb-3 rounded"

          value={selectedItem}

          onChange={(e) => setSelectedItem(e.target.value)}
        >
          <option value="">Select Item</option>

          {items.map((item) => (
            <option
              key={item.id}

              value={item.id}
            >
              {item.item_name} - {item.size}
            </option>
          ))}
        </select>

        <input
          className="border p-3 w-full mb-3 rounded"

          placeholder="Used Quantity"

          value={usedQuantity}

          onChange={(e) => setUsedQuantity(e.target.value)}
        />

        <input
          className="border p-3 w-full mb-3 rounded"

          placeholder="Reason"

          value={reason}

          onChange={(e) => setReason(e.target.value)}
        />

        <button
          onClick={useItem}

          className="bg-red-500 text-white px-5 py-3 rounded-xl"
        >
          Use Item
        </button>
      </div>

      {/* STOCK LIST */}

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Stock List</h2>

        <select
          className="border p-3 rounded mb-4"

          value={filterCategory}

          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="All">All</option>

          <option value="Mechanical">Mechanical</option>

          <option value="Electrical">Electrical</option>

          <option value="Hydraulic">Hydraulic</option>

          <option value="Other">Other</option>
        </select>

        {filteredItems.map((item) => (
          <div
            key={item.id}

            className="bg-white shadow rounded-2xl p-5 mb-4"
          >
            <h3 className="text-xl font-bold">{item.item_name}</h3>

            <p>Size: {item.size}</p>

            <p>Category: {item.category || "-"}</p>

            <p>
              Balance: {item.quantity} {item.unit}
            </p>

            <SpareActions
              item={item}

              onUpdate={loadItems}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default SpareInventory;
