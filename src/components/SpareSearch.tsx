import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


function SpareSearch(){


  const [items,setItems] = useState<any[]>([]);

  const [search,setSearch] = useState("");





  useEffect(()=>{

    loadItems();

  },[]);






  async function loadItems(){


    const {data:spares,error}=await supabase

      .from("spare_items")

      .select("*");



    if(error){

      console.log(error.message);

      return;

    }





    const {data:usage}=await supabase

      .from("spare_usage")

      .select("*");






    const summary = spares?.map((item)=>{


      const itemUsage = usage?.filter(

        (u)=>

          u.item_name === item.item_name

      ) || [];





      const used = itemUsage.reduce(

        (sum,u)=>

          sum + Number(u.used_quantity || 0),

        0

      );





      const lastUsage = itemUsage.sort(

        (a,b)=>

          new Date(b.created_at).getTime() -

          new Date(a.created_at).getTime()

      )[0];





      return {


        ...item,

        total:Number(item.quantity) + used,

        used,

        remaining:item.quantity,

        reason:lastUsage?.reason || "-",

        lastDate:lastUsage?.created_at || null


      };


    });





    setItems(summary || []);



  }






  const filteredItems = items.filter((item)=>{


    const value = search.toLowerCase();



    return (

      item.item_name

        ?.toLowerCase()

        .includes(value)

      ||

      item.size

        ?.toLowerCase()

        .includes(value)

    );


  });








  return (

    <div className="bg-white rounded-2xl shadow p-6">


      <h2 className="text-2xl font-bold mb-5">

        🔍 Search Spare Item

      </h2>





      <input

        type="text"

        placeholder="Search item or size..."

        value={search}

        onChange={(e)=>setSearch(e.target.value)}

        className="border rounded-xl p-3 w-full mb-5"

      />






      {

        search && filteredItems.map((item)=>(


          <div

            key={item.id}

            className="border rounded-xl p-5 mb-4"

          >



            <h3 className="text-xl font-bold">

              {item.item_name}

            </h3>




            <p>

              Size: {item.size}

            </p>





            <div className="grid md:grid-cols-5 gap-4 mt-5">



              <div>

                <p className="text-gray-500">

                  Total Stock

                </p>

                <p className="font-bold">

                  {item.total} {item.unit}

                </p>

              </div>




              <div>

                <p className="text-gray-500">

                  Used

                </p>

                <p className="font-bold text-red-600">

                  {item.used} {item.unit}

                </p>

              </div>





              <div>

                <p className="text-gray-500">

                  Remaining

                </p>

                <p className="font-bold text-green-600">

                  {item.remaining} {item.unit}

                </p>

              </div>





              <div>

                <p className="text-gray-500">

                  Last Reason

                </p>

                <p className="font-bold">

                  {item.reason}

                </p>

              </div>





              <div>

                <p className="text-gray-500">

                  Last Used

                </p>

                <p className="font-bold">

                  {

                    item.lastDate

                    ?

                    new Date(

                      item.lastDate

                    ).toLocaleDateString()

                    :

                    "-"

                  }

                </p>

              </div>




            </div>


          </div>


        ))

      }





      {

        search && filteredItems.length===0 &&

        (

          <p className="text-gray-500">

            No Item Found

          </p>

        )

      }



    </div>

  );


}


export default SpareSearch;