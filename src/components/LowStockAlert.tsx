import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


function LowStockAlert(){


  const [items,setItems] = useState<any[]>([]);



  useEffect(()=>{

    loadLowStock();

  },[]);





  async function loadLowStock(){


    const {data,error}=await supabase

      .from("spare_items")

      .select("*");



    if(error){

      console.log(error.message);

      return;

    }




    const lowStock = data?.filter(

      (item)=>

        Number(item.quantity) <= 10

    );



    setItems(lowStock || []);



  }






  return (

    <div className="bg-white rounded-2xl shadow p-6">


      <h2 className="text-2xl font-bold mb-5">

        ⚠️ Low Stock Alert

      </h2>




      {

        items.length === 0 ?


        (

          <p className="text-gray-500">

            No Low Stock Items

          </p>

        )


        :


        (

          <div className="space-y-4">


            {

              items.map((item)=>(


                <div

                  key={item.id}

                  className="border rounded-xl p-4"

                >


                  <h3 className="text-xl font-bold">

                    {item.item_name}

                  </h3>




                  <p>

                    Size: {item.size}

                  </p>




                  <p className="text-red-600 font-bold mt-2">

                    Remaining:

                    {" "}

                    {item.quantity}

                    {" "}

                    {item.unit}

                  </p>



                </div>


              ))

            }


          </div>

        )


      }



    </div>

  );


}


export default LowStockAlert;