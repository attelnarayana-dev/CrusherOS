import { useState } from "react";
import { supabase } from "../lib/supabase";


type Props = {

  onSave: (data:{
    amount:string;
  }) => void;

};





function SalesForm({ onSave }: Props) {



  const [customerName,setCustomerName] = useState("");

  const [customerPhone,setCustomerPhone] = useState("");

  const [vehicleNumber,setVehicleNumber] = useState("");

  const [material,setMaterial] = useState("");

  const [quantity,setQuantity] = useState("");

  const [rate,setRate] = useState("");

  const [paidAmount,setPaidAmount] = useState("");

  const [loading,setLoading] = useState(false);







  const amount =

    Number(quantity || 0) *

    Number(rate || 0);








  async function handleSave(){





    if(

      !customerName ||

      !material ||

      !quantity ||

      !rate

    ){


      alert("దయచేసి అన్ని వివరాలు నమోదు చేయండి");

      return;


    }







    setLoading(true);








    // Check Stock Available


    const { data:stock, error:stockError } = await supabase

      .from("stock_records")

      .select("id, quantity")

      .eq("material", material)

      .single();






    if(stockError || !stock){


      alert("ఈ Material stock లో లేదు ❌");

      setLoading(false);

      return;


    }






    if(Number(stock.quantity) < Number(quantity)){


      alert("Stock సరిపోదు ❌");

      setLoading(false);

      return;


    }







    // Save Sale


    const {error}=await supabase

      .from("sales_records")

      .insert([

        {

          customer_name:customerName,

          customer_phone:customerPhone,

          vehicle_number:vehicleNumber,

          material,

          quantity:Number(quantity),

          rate:Number(rate),

          amount:Number(amount),

          paid_amount:Number(paidAmount || 0)

        }

      ]);







    if(error){


      console.log(error);

      alert(error.message);

      setLoading(false);

      return;


    }








    // Reduce Stock


    const newStock =

      Number(stock.quantity) -

      Number(quantity);






    const {error:updateError}=await supabase

      .from("stock_records")

      .update({

        quantity:newStock

      })

      .eq("id",stock.id);






    if(updateError){


      alert(updateError.message);

      setLoading(false);

      return;


    }
    setLoading(false);


    alert("అమ్మకం సేవ్ అయింది ✅");



    onSave({

      amount:String(amount)

    });





    setCustomerName("");

    setCustomerPhone("");

    setVehicleNumber("");

    setMaterial("");

    setQuantity("");

    setRate("");

    setPaidAmount("");



  }









  return (



    <div className="rounded-2xl bg-white p-6 shadow border">



      <h2 className="text-xl font-bold">

        ఈరోజు అమ్మకం నమోదు

      </h2>






      <div className="mt-6 space-y-4">






        <input

          value={customerName}

          onChange={(e)=>

            setCustomerName(e.target.value)

          }

          placeholder="Customer పేరు"

          className="w-full rounded-xl border p-3"

        />







        <input

          value={customerPhone}

          onChange={(e)=>

            setCustomerPhone(e.target.value)

          }

          placeholder="Mobile Number"

          type="tel"

          className="w-full rounded-xl border p-3"

        />







        <input

          placeholder="🚚 Vehicle Number"

          value={vehicleNumber}

          onChange={(e)=>

            setVehicleNumber(e.target.value)

          }

          className="w-full rounded-xl border p-3"

        />







        <input

          value={material}

          onChange={(e)=>

            setMaterial(e.target.value)

          }

          placeholder="Material (20mm Metal)"

          className="w-full rounded-xl border p-3"

        />







        <input

          value={quantity}

          onChange={(e)=>

            setQuantity(e.target.value)

          }

          type="number"

          placeholder="Quantity Tons"

          className="w-full rounded-xl border p-3"

        />







        <input

          value={rate}

          onChange={(e)=>

            setRate(e.target.value)

          }

          type="number"

          placeholder="Rate"

          className="w-full rounded-xl border p-3"

        />







        <div className="rounded-xl bg-zinc-100 p-4">


          <p>

            మొత్తం బిల్

          </p>



          <h3 className="text-2xl font-bold">

            ₹{amount}

          </h3>



        </div>







        <input

          value={paidAmount}

          onChange={(e)=>

            setPaidAmount(e.target.value)

          }

          type="number"

          placeholder="Paid Amount"

          className="w-full rounded-xl border p-3"

        />








        <button

          onClick={handleSave}

          disabled={loading}

          className="w-full rounded-xl bg-green-600 py-3 text-white"

        >



          {

            loading

            ? "Saving..."

            : "అమ్మకం సేవ్ చేయండి"

          }



        </button>






      </div>





    </div>



  );


}





export default SalesForm;