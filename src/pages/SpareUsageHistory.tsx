import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

import SpareSearch from "../components/SpareSearch";
import LowStockAlert from "../components/LowStockAlert";
import SpareStockSummary from "../components/SpareStockSummary";



function SpareUsageHistory(){


  const [history,setHistory] = useState<any[]>([]);



  useEffect(()=>{

    loadHistory();

  },[]);




  async function loadHistory(){


    const {data:usage,error}=await supabase

      .from("spare_usage")

      .select("*")

      .order("created_at",{ascending:false});



    if(error){

      console.log(error.message);

      return;

    }





    const {data:items}=await supabase

      .from("spare_items")

      .select("*");





    const finalData = usage?.map((record)=>{


      const item = items?.find(

        (i)=>

          i.item_name === record.item_name

      );



      return {

        ...record,

        size:item?.size || "-",

        remaining:item?.quantity ?? 0,

        unit:item?.unit || record.unit

      };


    });




    setHistory(finalData || []);



  }







  return (

    <div className="p-6">


      <h1 className="text-3xl font-bold mb-6">

        Spare Usage History

      </h1>





      {/* Search */}

      <div className="mb-8">

        <SpareSearch />

      </div>






      {/* Low Stock */}

      <div className="mb-8">

        <LowStockAlert />

      </div>







      {/* Summary */}

      <div className="mb-8">

        <SpareStockSummary />

      </div>








      {/* Usage Details */}

      <div className="bg-white rounded-2xl shadow p-6">


        <h2 className="text-2xl font-bold mb-5">

          Usage Details

        </h2>





        {

          history.length === 0 ?


          (

            <p className="text-gray-500">

              No Usage History Found

            </p>

          )


          :


          (

            <div className="space-y-5">


              {

                history.map((item)=>(


                  <div

                    key={item.id}

                    className="border rounded-xl p-5"

                  >


                    <h3 className="text-xl font-bold">

                      {item.item_name}

                    </h3>




                    <p>

                      Size: {item.size}

                    </p>





                    <p className="mt-2">

                      Used:

                      {" "}

                      {item.used_quantity}

                      {" "}

                      {item.unit}

                    </p>





                    <p className="text-green-600 font-bold">

                      Remaining:

                      {" "}

                      {item.remaining}

                      {" "}

                      {item.unit}

                    </p>





                    <p>

                      Reason:

                      {" "}

                      {item.reason || "No Reason"}

                    </p>





                    <p className="text-sm text-gray-500 mt-2">

                      Date:

                      {" "}

                      {new Date(

                        item.created_at

                      ).toLocaleDateString()}

                    </p>




                  </div>


                ))

              }



            </div>


          )


        }



      </div>



    </div>

  );


}



export default SpareUsageHistory;