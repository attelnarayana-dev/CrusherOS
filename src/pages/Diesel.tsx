import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type DieselRecord = {
  id: string;
  vehicle_number: string;
  driver_name: string;
  litres: string | number;
  rate: string | number;
  total_amount: string | number;
  created_at: string;
};

function Diesel() {
  const [records, setRecords] = useState<DieselRecord[]>([]);

  const [vehicleNumber, setVehicleNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [rate, setRate] = useState("");
  const [search, setSearch] = useState("");
  const [litres, setLitres] = useState("");

  const [loading, setLoading] = useState(false);

  const [editRecord, setEditRecord] =
    useState<DieselRecord | null>(null);

  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    loadDiesel();
  }, []);

  async function loadDiesel() {
    const { data, error } = await supabase
      .from("diesel_records")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.log(error);
      alert(error.message);
      return;
    }

    setRecords(data || []);
  }

  async function saveDiesel() {
     if (
  !vehicleNumber.trim() ||
  !driverName.trim() ||
  !litres ||
  !rate
) {
      alert("దయచేసి Vehicle, Driver Name, Litres అన్ని నమోదు చేయండి");
      return;
    }

    if (Number(litres) <= 0) {
      alert("Litres 0 కంటే ఎక్కువ ఉండాలి");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("diesel_records")
      .insert([
  {
    vehicle_number: vehicleNumber.trim().toUpperCase(),

    driver_name: driverName.trim(),

    litres: Number(litres),

    rate: Number(rate),

    total_amount:
      Number(litres) * Number(rate),
  },
])

    setLoading(false);

    if (error) {
      console.log(error);
      alert(error.message);
      return;
    }

    alert("Diesel వివరాలు సేవ్ అయ్యాయి ✅");

    setVehicleNumber("");
    setDriverName("");
    setLitres("");
    setRate("");

    loadDiesel();
  }

  async function updateDiesel() {
    if (!editRecord) return;

    if (
      !editRecord.vehicle_number.trim() ||
      !editRecord.driver_name.trim() ||
      Number(editRecord.litres) <= 0
    ) {
      alert("దయచేసి అన్ని వివరాలు సరిగ్గా నమోదు చేయండి");
      return;
    }

    setEditLoading(true);

    const { error } = await supabase
      .from("diesel_records")
      .update({
        vehicle_number:
          editRecord.vehicle_number.trim().toUpperCase(),

        driver_name:
          editRecord.driver_name.trim(),

        litres:
          Number(editRecord.litres),
      })
      .eq("id", editRecord.id);

    setEditLoading(false);

    if (error) {
      console.log(error);
      alert(error.message);
      return;
    }

    alert("Diesel వివరాలు update అయ్యాయి ✅");

    setEditRecord(null);

    loadDiesel();
  }

  async function deleteDiesel(id: string) {
    const confirmDelete = window.confirm(
      "ఈ Diesel recordని delete చేయాలా?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("diesel_records")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      alert(error.message);
      return;
    }

    alert("Diesel record delete అయింది 🗑️");

    setRecords((prev) =>
      prev.filter((item) => item.id !== id)
    );
  }

  const filteredRecords = records.filter((item) => {

  const text = search.toLowerCase();

  return (
    item.vehicle_number
      .toLowerCase()
      .includes(text) ||

    item.driver_name
      .toLowerCase()
      .includes(text)
  );

});

  const totalLitres = records.reduce(
  (sum, item) =>
    sum + Number(item.litres || 0),
  0
);


const totalAmount = records.reduce(
  (sum, item) =>
    sum + Number(item.total_amount || 0),
  0
);

  return (
    <div className="space-y-8">

      {/* ADD DIESEL */}

      <div className="rounded-2xl bg-white p-6 shadow border">

        <h1 className="text-2xl font-bold">
          ⛽ Diesel నమోదు
        </h1>

        <p className="mt-2 text-sm text-zinc-500">
          వాహనం మరియు Driver ఉపయోగించిన Diesel వివరాలు నమోదు చేయండి
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">

          <input
            value={vehicleNumber}
            onChange={(e) =>
              setVehicleNumber(e.target.value)
            }
            placeholder="Vehicle Number"
            className="w-full rounded-xl border p-3"
          />

          <input
            value={driverName}
            onChange={(e) =>
              setDriverName(e.target.value)
            }
            placeholder="Driver Name"
            className="w-full rounded-xl border p-3"
          />

          <input
            value={litres}
            onChange={(e) =>
              setLitres(e.target.value)
            }
            type="number"
            min="0"
            step="0.1"
            placeholder="Diesel Litres"
            className="w-full rounded-xl border p-3"
          />


          <input
  value={rate}
  onChange={(e) =>
    setRate(e.target.value)
  }
  type="number"
  min="0"
  step="0.01"
  placeholder="Diesel Rate ₹"
  className="w-full rounded-xl border p-3"
/>

        </div>

        <button
          onClick={saveDiesel}
          disabled={loading}
          className="mt-5 w-full rounded-xl bg-orange-500 py-3 font-semibold text-white 
hover:bg-orange-600 disabled:opacity-50"
        >
          {loading
            ? "సేవ్ అవుతోంది..."
            : "Diesel సేవ్ చేయండి"}
        </button>

      </div>


      {/* SUMMARY */}

      <div className="rounded-2xl bg-white p-6 shadow border">

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

          <div>

            <h2 className="text-xl font-bold">
              ⛽ Diesel History
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              మొత్తం Diesel Records: {records.length}
            </p>

          </div>

          <div className="rounded-xl bg-orange-50 px-5 py-3">

            <p className="text-sm text-zinc-500">
              మొత్తం Diesel
            </p>

            <p className="text-2xl font-bold text-orange-600">
              {totalLitres} L
            </p>

          </div>

         <div className="rounded-xl bg-green-50 px-5 py-3">

  <p className="text-sm text-zinc-500">
    మొత్తం Diesel ఖర్చు
  </p>

  <p className="text-2xl font-bold text-green-600">
    ₹{totalAmount.toLocaleString()}
  </p>

</div>


        </div>

        <input
  value={search}
  onChange={(e) =>
    setSearch(e.target.value)
  }
  placeholder="🔍 Vehicle / Driver Search"
  className="mt-5 w-full rounded-xl border p-3"
/>

        {/* TABLE */}

        <div className="mt-6 overflow-x-auto">

          <table className="w-full text-left">

            <thead>

              <tr className="border-b">

                <th className="p-3">
                  తేదీ
                </th>

                <th className="p-3">
                  Vehicle
                </th>

                <th className="p-3">
                  Driver
                </th>

                <th className="p-3">
                  Litres
                </th>
                <th className="p-3">
  Rate
</th>

<th className="p-3">
  Total Amount
</th>

                <th className="p-3">
                  Action
                </th>

              </tr>

            </thead>


            <tbody>

              {records.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className="p-8 text-center text-zinc-500"
                  >
                    ఇంకా Diesel records లేవు
                  </td>

                </tr>

              ) : (

                filteredRecords.map((item) => (

                  <tr
                    key={item.id}
                    className="border-b"
                  >

                    <td className="p-3">

                      {new Date(
                        item.created_at
                      ).toLocaleDateString()}

                    </td>


                    <td className="p-3 font-semibold">

                      {item.vehicle_number}

                    </td>


                    <td className="p-3">

                      {item.driver_name}

                    </td>


                    <td className="p-3 font-semibold">
  {item.litres} L
</td>

<td className="p-3 font-semibold">
  ₹{item.rate}
</td>

<td className="p-3 font-semibold">
  ₹{item.total_amount}
</td>


                    <td className="p-3">

                      <div className="flex gap-2">

                        <button
                          onClick={() =>
                            setEditRecord(item)
                          }
                          className="rounded-lg bg-blue-500 px-3 py-2 text-sm text-white 
hover:bg-blue-600"
                        >
                          Edit
                        </button>


                        <button
                          onClick={() =>
                            deleteDiesel(item.id)
                          }
                          className="rounded-lg bg-red-500 px-3 py-2 text-sm text-white 
hover:bg-red-600"
                        >
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* EDIT */}

      {editRecord && (

        <div className="rounded-2xl bg-white p-6 shadow border">

          <h2 className="text-xl font-bold">
            ✏️ Diesel Update
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">

            <input
              value={editRecord.vehicle_number}
              onChange={(e) =>
                setEditRecord({
                  ...editRecord,
                  vehicle_number:
                    e.target.value,
                })
              }
              placeholder="Vehicle Number"
              className="w-full rounded-xl border p-3"
            />


            <input
              value={editRecord.driver_name}
              onChange={(e) =>
                setEditRecord({
                  ...editRecord,
                  driver_name:
                    e.target.value,
                })
              }
              placeholder="Driver Name"
              className="w-full rounded-xl border p-3"
            />


            <input
              value={editRecord.litres}
              onChange={(e) =>
                setEditRecord({
                  ...editRecord,
                  litres:
                    Number(e.target.value),
                })
              }
              type="number"
              min="0"
              step="0.1"
              placeholder="Litres"
              className="w-full rounded-xl border p-3"
            />

          </div>


          <div className="mt-5 flex gap-3">

            <button
              onClick={updateDiesel}
              disabled={editLoading}
              className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white"
            >
              {editLoading
                ? "Updating..."
                : "Save Update"}
            </button>


            <button
              onClick={() =>
                setEditRecord(null)
              }
              className="rounded-xl bg-zinc-200 px-5 py-3 font-semibold text-zinc-700"
            >
              Cancel
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Diesel;
