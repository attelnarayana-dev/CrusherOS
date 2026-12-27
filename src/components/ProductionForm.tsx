import { useState } from "react";
import { supabase } from "../lib/supabase";

type Props = {
  onSave: (data: { material: string; quantity: string }) => void;
};

function normalizeMaterial(material: string) {
  return material
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase()
    .replace(/\s*MM\s*$/, " MM");
}

function ProductionForm({ onSave }: Props) {
  const [material, setMaterial] = useState("");

  const [quantity, setQuantity] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!material.trim() || !quantity.trim()) {
      alert("దయచేసి అన్ని వివరాలు నమోదు చేయండి");

      return;
    }

    const numericQuantity = Number(quantity);

    if (isNaN(numericQuantity) || numericQuantity <= 0) {
      alert("సరైన quantity నమోదు చేయండి");

      return;
    }

    setLoading(true);

    const cleanMaterial = normalizeMaterial(material);

    console.log("NORMALIZED MATERIAL:", cleanMaterial);

    // ==========================================
    // 1. SAVE PRODUCTION RECORD
    // ==========================================

    const { error: productionError } = await supabase

      .from("production_records")

      .insert([
        {
          material: cleanMaterial,

          quantity: String(numericQuantity),
        },
      ]);

    if (productionError) {
      console.log("PRODUCTION ERROR:", productionError);

      alert(productionError.message);

      setLoading(false);

      return;
    }

    // ==========================================
    // 2. CHECK EXISTING STOCK
    // ==========================================

    const { data: existingStock, error: stockFetchError } = await supabase

      .from("stock_records")

      .select("id, material, quantity")

      .eq("material", cleanMaterial)

      .maybeSingle();

    if (stockFetchError) {
      console.log("STOCK FETCH ERROR:", stockFetchError);

      alert(stockFetchError.message);

      setLoading(false);

      return;
    }

    // ==========================================
    // 3. UPDATE EXISTING STOCK
    // ==========================================

    if (existingStock) {
      const newQuantity = Number(existingStock.quantity || 0) + numericQuantity;

      const { error: updateError } = await supabase

        .from("stock_records")

        .update({
          quantity: newQuantity,

          material: cleanMaterial,
        })

        .eq("id", existingStock.id);

      if (updateError) {
        console.log("STOCK UPDATE ERROR:", updateError);

        alert(updateError.message);

        setLoading(false);

        return;
      }
    }

    // ==========================================
    // 4. CREATE NEW STOCK
    // ==========================================
    else {
      const { error: insertError } = await supabase

        .from("stock_records")

        .insert([
          {
            material: cleanMaterial,

            quantity: numericQuantity,
          },
        ]);

      if (insertError) {
        console.log("STOCK INSERT ERROR:", insertError);

        alert(insertError.message);

        setLoading(false);

        return;
      }
    }

    // ==========================================
    // 5. SUCCESS
    // ==========================================

    setLoading(false);

    alert("ఈరోజు ఉత్పత్తి సేవ్ అయింది ✅");

    onSave({
      material: cleanMaterial,

      quantity: String(numericQuantity),
    });

    setMaterial("");

    setQuantity("");
  }

  return (
    <div className="rounded-2xl bg-white p-6 thick border">
      <h2 className="text-xl font-bold">ఈరోజు ఉత్పత్తి నమోదు</h2>

      <p className="mt-2 text-sm text-zinc-500">
        ఈరోజు తయారైన మెటీరియల్ వివరాలు నమోదు చేయండి
      </p>

      <div className="mt-6 space-y-4">
        {/* MATERIAL */}

        <input
          value={material}

          onChange={(e) => setMaterial(e.target.value)}

          placeholder="మెటీరియల్ పేరు (ఉదా: 20mm Metal)"

          className="w-full rounded-xl border p-3"
        />

        {/* QUANTITY */}

        <input
          value={quantity}

          onChange={(e) => setQuantity(e.target.value)}

          type="number"

          min="0"

          step="0.01"

          placeholder="పరిమాణం (టన్నులు)"

          className="w-full rounded-xl border p-3"
        />

        {/* SAVE */}

        <button
          onClick={handleSave}

          disabled={loading}

          className="w-full rounded-xl bg-orange-500 py-3 text-white font-semibold disabled:opacity-50"
        >
          {loading ? "సేవ్ అవుతోంది..." : "ఉత్పత్తి సేవ్ చేయండి"}
        </button>
      </div>
    </div>
  );
}

export default ProductionForm;
