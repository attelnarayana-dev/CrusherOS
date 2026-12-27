import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


type StockItem = {

  material: string;

  quantity: number;

};


function StockSummary() {


  const [stocks, setStocks] =
    useState<StockItem[]>([]);


  const [loading, setLoading] =
    useState(true);


  const [editMaterial, setEditMaterial] =
    useState("");


  const [editQuantity, setEditQuantity] =
    useState("");


  const [saving, setSaving] =
    useState(false);





  useEffect(() => {

    loadStock();

  }, []);





  function cleanMaterial(material: string) {

    return material

      .trim()

      .replace(/\s+/g, " ")

      .toUpperCase();

  }





  async function loadStock() {

    setLoading(true);


    const { data, error } =
      await supabase

        .from("stock_records")

        .select(
          "id, material, quantity, created_at"
        )

        .order(
          "created_at",
          {
            ascending: false
          }
        );



    if (error) {

      console.log(error);

      setLoading(false);

      return;

    }





    const grouped:
      Record<string, number> = {};





    (data || []).forEach((item) => {

      const material =
        cleanMaterial(item.material);


      const quantity =
        Number(item.quantity || 0);


      if (!grouped[material]) {

        grouped[material] = 0;

      }


      grouped[material] += quantity;

    });





    const finalStock: StockItem[] =

      Object.keys(grouped)

        .filter(
          material =>
            grouped[material] > 0
        )

        .map(material => ({

          material,

          quantity:
            grouped[material]

        }));





    setStocks(finalStock);

    setLoading(false);

  }





  function startEdit(item: StockItem) {

    setEditMaterial(item.material);

    setEditQuantity(
      String(item.quantity)
    );

  }
    async function saveEdit() {


    if (!editMaterial || !editQuantity) {

      alert("దయచేసి అన్ని వివరాలు నమోదు చేయండి");

      return;

    }


    const cleanName =
      cleanMaterial(editMaterial);


    const newQuantity =
      Number(editQuantity);


    if (isNaN(newQuantity) || newQuantity < 0) {

      alert("సరైన quantity నమోదు చేయండి");

      return;

    }


    setSaving(true);





    const { data: allStocks, error: fetchError } =
      await supabase

        .from("stock_records")

        .select("id, material, quantity");





    if (fetchError) {

      alert(fetchError.message);

      setSaving(false);

      return;

    }





    const matchingStocks =
      (allStocks || []).filter(

        item =>
          cleanMaterial(item.material) ===
          cleanName

      );





    if (matchingStocks.length === 0) {

      alert("Stock record దొరకలేదు ❌");

      setSaving(false);

      return;

    }





    const firstStock =
      matchingStocks[0];





    const { error: updateError } =
      await supabase

        .from("stock_records")

        .update({

          material: cleanName,

          quantity: newQuantity

        })

        .eq(
          "id",
          firstStock.id
        );





    if (updateError) {

      alert(updateError.message);

      setSaving(false);

      return;

    }





    // Remove duplicate stock rows
    // with the same material

    const duplicateIds =
      matchingStocks

        .slice(1)

        .map(item => item.id);





    if (duplicateIds.length > 0) {

      const { error: duplicateError } =
        await supabase

          .from("stock_records")

          .delete()

          .in(
            "id",
            duplicateIds
          );


      if (duplicateError) {

        console.log(
          "Duplicate cleanup error:",
          duplicateError
        );

      }

    }





    setSaving(false);

    setEditMaterial("");

    setEditQuantity("");





    alert("Stock update అయింది ✅");


    loadStock();

  }





  if (loading) {

    return (

      <div className="rounded-2xl bg-white p-6 shadow">

        Loading stock...

      </div>

    );

  }





  return (

    <div className="space-y-6">


      <div className="grid gap-5 md:grid-cols-3">


        {stocks.length === 0 ? (

          <div className="rounded-2xl bg-white p-6 shadow">

            <h2 className="text-xl font-bold">

              Stock Empty

            </h2>


            <p className="mt-2 text-gray-500">

              Production add చేస్తే stock కనిపిస్తుంది

            </p>

          </div>

        ) : (

          stocks.map((item) => (

            <div

              key={item.material}

              className="rounded-2xl bg-white p-6 shadow-xl"

            >


              <h2 className="text-xl font-bold">

                {item.material}

              </h2>


              <p className="mt-4 text-gray-600">

                Available Stock

              </p>


              <h3 className="text-3xl font-bold">

                {item.quantity} Tons

              </h3>


              <button

                onClick={() => startEdit(item)}

                className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-white"

              >

                ✏️ Edit

              </button>


            </div>

          ))

        )}

      </div>
            {editMaterial && (

        <div className="rounded-2xl bg-white p-6 shadow-xl">

          <h2 className="text-xl font-bold">

            ✏️ Stock Edit

          </h2>


          <div className="mt-5 grid gap-4 md:grid-cols-2">


            <div>

              <label className="mb-2 block text-sm font-medium">

                Material

              </label>


              <input

                value={editMaterial}

                onChange={(e) =>
                  setEditMaterial(e.target.value)
                }

                className="w-full rounded-xl border p-3"

                placeholder="Material"

              />

            </div>


            <div>

              <label className="mb-2 block text-sm font-medium">

                Quantity (Tons)

              </label>


              <input

                type="number"

                value={editQuantity}

                onChange={(e) =>
                  setEditQuantity(e.target.value)
                }

                className="w-full rounded-xl border p-3"

                placeholder="Quantity"

              />

            </div>


          </div>


          <div className="mt-5 flex gap-3">


            <button

              onClick={saveEdit}

              disabled={saving}

              className="rounded-xl bg-green-600 px-5 py-3 text-white"

            >

              {saving
                ? "Saving..."
                : "💾 Save Changes"}

            </button>


            <button

              onClick={() => {

                setEditMaterial("");

                setEditQuantity("");

              }}

              className="rounded-xl bg-gray-400 px-5 py-3 text-white"

            >

              Cancel

            </button>


          </div>

        </div>

      )}

    </div>

  );

}


export default StockSummary;