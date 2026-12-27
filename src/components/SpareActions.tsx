import { useState } from "react";
import { supabase } from "../lib/supabase";


function SpareActions({item,onUpdate}:any){


  const [edit,setEdit] = useState(false);


  const [name,setName] = useState(item.item_name);

  const [size,setSize] = useState(item.size);

  const [quantity,setQuantity] = useState(item.quantity);

  const [unit,setUnit] = useState(item.unit);







  async function updateItem(){


    const {error}=await supabase

      .from("spare_items")

      .update({

        item_name:name,

        size:size,

        quantity:Number(quantity),

        unit:unit

      })

      .eq(

        "id",

        item.id

      );





    if(error){

      alert(error.message);

      console.log(error);

      return;

    }



    alert("Item Updated Successfully");


    setEdit(false);


    onUpdate();



  }









  async function deleteItem(){


    console.log(

      "DELETE CLICKED",

      item

    );



    console.log(

      "TRYING DELETE",

      item.id

    );





    const {error}=await supabase

      .from("spare_items")

      .delete()

      .eq(

        "id",

        item.id

      );





    if(error){


      alert(error.message);


      console.log(error);


      return;


    }





    alert(

      "Item Deleted Successfully"

    );



    onUpdate();



  }









  return (

    <div className="mt-4">


      {

        edit ?


        (

          <div className="space-y-3">


            <input

              value={name}

              onChange={(e)=>setName(e.target.value)}

              className="border p-2 rounded w-full"

              placeholder="Item Name"

            />





            <input

              value={size}

              onChange={(e)=>setSize(e.target.value)}

              className="border p-2 rounded w-full"

              placeholder="Size"

            />





            <input

              value={quantity}

              onChange={(e)=>setQuantity(e.target.value)}

              className="border p-2 rounded w-full"

              placeholder="Quantity"

            />





            <select

              value={unit}

              onChange={(e)=>setUnit(e.target.value)}

              className="border p-2 rounded w-full"

            >

              <option value="Nos">

                Nos

              </option>


              <option value="Mtr">

                Mtr

              </option>


              <option value="Liters">

                Liters

              </option>


              <option value="Kg">

                Kg

              </option>


              <option value="Ton">

                Ton

              </option>


              <option value="Set">

                Set

              </option>


              <option value="Box">

                Box

              </option>


            </select>





            <button

              onClick={updateItem}

              className="bg-green-600 text-white px-4 py-2 rounded"

            >

              Save

            </button>



          </div>


        )


        :


        (

          <div className="flex gap-3">


            <button

              onClick={()=>setEdit(true)}

              className="bg-blue-600 text-white px-4 py-2 rounded"

            >

              Edit

            </button>





            <button

              onClick={deleteItem}

              className="bg-red-600 text-white px-4 py-2 rounded"

            >

              Delete

            </button>



          </div>


        )


      }



    </div>

  );


}


export default SpareActions;