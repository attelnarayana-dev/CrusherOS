import { useState } from "react";
import { supabase } from "../lib/supabase";


type Props = {
  onSave: () => void;
};


function ExpenseForm({ onSave }: Props) {


  const [expenseName,setExpenseName] = useState("");
  const [category,setCategory] = useState("");
  const [amount,setAmount] = useState("");
  const [loading,setLoading] = useState(false);




  async function handleSave(){


    if(!expenseName || !category || !amount){

      alert("దయచేసి అన్ని వివరాలు నమోదు చేయండి");

      return;

    }



    setLoading(true);



    const {error} = await supabase

      .from("expense_records")

      .insert([

        {
          expense_name: expenseName,
          category: category,
          amount: amount
        }

      ]);



    setLoading(false);



    if(error){

      console.log(error);

      alert(error.message);

      return;

    }



    alert("ఖర్చు సేవ్ అయింది ✅");



    setExpenseName("");

    setCategory("");

    setAmount("");



    onSave();


  }






  return (

    <div className="rounded-2xl bg-white p-6 shadow border">


      <h2 className="text-xl font-bold">

        ఈరోజు ఖర్చు నమోదు

      </h2>



      <div className="mt-6 space-y-4">



        <input

          value={expenseName}

          onChange={(e)=>setExpenseName(e.target.value)}

          placeholder="ఖర్చు పేరు (ఉదా: Diesel)"

          className="w-full rounded-xl border p-3"

        />





        <input

          value={category}

          onChange={(e)=>setCategory(e.target.value)}

          placeholder="దేనికి ఖర్చు (ఉదా: Machine Fuel)"

          className="w-full rounded-xl border p-3"

        />





        <input

          value={amount}

          onChange={(e)=>setAmount(e.target.value)}

          type="number"

          placeholder="Amount"

          className="w-full rounded-xl border p-3"

        />





        <button

          onClick={handleSave}

          disabled={loading}

          className="w-full rounded-xl bg-red-500 py-3 text-white font-semibold"

        >

          {loading ? "Saving..." : "ఖర్చు సేవ్ చేయండి"}

        </button>



      </div>



    </div>

  );

}


export default ExpenseForm;