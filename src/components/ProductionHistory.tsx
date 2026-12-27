import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


type Production = {
  id:string;
  material:string;
  quantity:string | number;
  created_at:string;
};

function normalizeMaterial(material: string) {

  return material
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/(\d+)(MM)/, "$1 MM");

}


function ProductionHistory(){


  const [records,setRecords] = useState<Production[]>([]);


  const [editProduction,setEditProduction] =
    useState<Production | null>(null);


  const [loading,setLoading] = useState(false);



  const [materialSearch,setMaterialSearch] = useState("");

  const [dateSearch,setDateSearch] = useState("");

  const [tonsSearch,setTonsSearch] = useState("");







  useEffect(()=>{

    loadHistory();

  },[]);









  async function loadHistory(){


    const {data,error}=await supabase

      .from("production_records")

      .select("*")

      .order(
        "created_at",
        {
          ascending:false
        }
      );





    if(error){

      console.log(error);

      return;

    }



    setRecords(data || []);


  }









  async function updateProduction(){


    if(!editProduction) return;



    setLoading(true);





    const {error}=await supabase

      .from("production_records")

      .update({

        material:editProduction.material,

        quantity:editProduction.quantity

      })

      .eq(
        "id",
        editProduction.id
      );





    setLoading(false);
    





    if(error){

      alert(error.message);

      return;

    }




    alert("ఉత్పత్తి update అయింది ✅");



    setEditProduction(null);

    loadHistory();


  }









  // DELETE PRODUCTION + UPDATE STOCK

  async function deleteProduction(id:string){


    console.log("DELETE CLICKED ID:", id);





    // Get production details

    const { data:production, error:fetchError } = await supabase

      .from("production_records")

      .select("material, quantity")

      .eq("id", id)

      .single();





    if(fetchError){


      alert(fetchError.message);

      return;


    }






    // Delete production record

    const { error:deleteError } = await supabase

      .from("production_records")

      .delete()

      .eq("id", id);






    if(deleteError){


      alert(deleteError.message);

      return;


    }






    // Reduce stock


    const { data:stock } = await supabase

      .from("stock_records")

      .select("id, quantity")

      .eq("material", production.material)

      .single();







    if(stock){



      const newQuantity =

        Number(stock.quantity) -

        Number(production.quantity);






      await supabase

        .from("stock_records")

        .update({

          quantity:

            newQuantity < 0

            ? 0

            : newQuantity

        })

        .eq("id", stock.id);



    }







    setRecords(prev =>

      prev.filter(

        item => item.id !== id

      )

    );





    alert(

      "ఉత్పత్తి delete అయింది 🗑️ Stock update అయింది ✅"

    );





    loadHistory();



  }
  const normalizedRecords = records.map((item) => ({

  ...item,

  material: normalizeMaterial(item.material)

}));

const groupedRecords = Object.values(
  normalizedRecords.reduce<Record<string, Production>>(
    (acc, item) => {

      const key = item.material + "_" + item.created_at.split("T")[0];

      if (!acc[key]) {
        acc[key] = {
          ...item,
          quantity: 0
        };
      }

      acc[key].quantity =
        Number(acc[key].quantity || 0) +
        Number(item.quantity || 0);

      return acc;

    },
    {}
  )
);


  const filteredRecords = groupedRecords.filter((item)=>{


    const materialMatch = item.material

      .toLowerCase()

      .includes(
        materialSearch.toLowerCase()
      );





    const dateMatch = dateSearch

      ? item.created_at.startsWith(dateSearch)

      : true;





    

     const tonsMatch = tonsSearch
  ? String(item.quantity).includes(tonsSearch)
  : true;



    return (

      materialMatch &&

      dateMatch &&

      tonsMatch

    );


  });






  const totalProduction = filteredRecords.reduce(

    (sum,item)=>

      sum + Number(item.quantity || 0),

    0

  );







  return (



    <div className="mt-8 rounded-2xl bg-white p-6 shadow">





      <h2 className="text-xl font-bold">

        🏭 ఉత్పత్తి చరిత్ర

      </h2>





      <p className="mt-1 text-sm text-zinc-500">

        అన్ని Production Records

      </p>







      <div className="mt-5 flex flex-wrap gap-4">





        <input

          value={materialSearch}

          onChange={(e)=>

            setMaterialSearch(e.target.value)

          }

          placeholder="🔍 Material Search"

          className="rounded-xl border p-3"

        />






        <input

          type="number"

          value={tonsSearch}

          onChange={(e)=>

            setTonsSearch(e.target.value)

          }

          placeholder="🔢 Tons Search"

          className="rounded-xl border p-3"

        />






        <input

          type="date"

          value={dateSearch}

          onChange={(e)=>

            setDateSearch(e.target.value)

          }

          className="rounded-xl border p-3"

        />





      </div>








      <div className="mt-5">


        <h3 className="mb-4 font-bold">

          మొత్తం ఉత్పత్తి: {totalProduction} Tons

        </h3>





        <div className="overflow-x-auto">



          <table className="w-full text-left">



            <thead>


              <tr className="border-b">


                <th className="p-3">

                  తేదీ

                </th>


                <th className="p-3">

                  Material

                </th>


                <th className="p-3">

                  Tons

                </th>


                <th className="p-3">

                  Action

                </th>


              </tr>


            </thead>






            <tbody>



              {

                filteredRecords.map((item)=>(



                  <tr

                    key={item.id}

                    className="border-b"

                  >




                    <td className="p-3">

                      {

                        new Date(item.created_at)

                        .toLocaleDateString()

                      }

                    </td>






                    <td className="p-3">

                      {item.material
                        .trim()
                        .replace(/\s+/g, "")
                        .toUpperCase()
                        .replace(/(\d+)(MM)/, "$1 MM")}



                      


                    </td>






                    <td className="p-3">

                      {item.quantity} Tons

                    </td>







                    <td className="p-3 space-x-2">



                      <button


                        onClick={()=>setEditProduction(item)}


                        className="rounded-lg bg-blue-500 px-3 py-2 text-white"


                      >

                        Edit

                      </button>







                      <button


                        onClick={()=>deleteProduction(item.id)}


                        className="rounded-lg bg-red-500 px-3 py-2 text-white"


                      >

                        Delete

                      </button>



                    </td>





                  </tr>



                ))


              }




            </tbody>




          </table>



        </div>



      </div>









      {
        editProduction && (



          <div className="mt-6 rounded-xl border p-5">



            <h3 className="font-bold">

              Update Production

            </h3>






            <input


              value={editProduction.material}


              onChange={(e)=>

                setEditProduction({

                  ...editProduction,

                  material:e.target.value

                })

              }


              className="mt-3 w-full rounded-xl border p-3"


            />






            <input


              value={editProduction.quantity}


              onChange={(e)=>

                setEditProduction({

                  ...editProduction,

                  quantity:e.target.value

                })

              }


              className="mt-3 w-full rounded-xl border p-3"


            />







            <button


              onClick={updateProduction}


              disabled={loading}


              className="mt-4 rounded-xl bg-green-600 px-5 py-3 text-white"


            >

              {loading ? "Updating..." : "Save Update"}

            </button>





          </div>



        )

      }





    </div>


  );


}





export default ProductionHistory;