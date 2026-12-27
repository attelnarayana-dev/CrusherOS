import { supabase } from "../lib/supabase";


function StockSync(){


  async function syncStock(){


    console.log("SYNC STARTED");



    // 1. GET PRODUCTION DATA

    const {
      data: productions,
      error: productionError

    } = await supabase

      .from("production_records")

      .select("material, quantity");




    console.log(
      "PRODUCTION DATA:",
      productions
    );


    console.log(
      "PRODUCTION ERROR:",
      productionError
    );





    if(productionError){


      alert(
        productionError.message
      );


      return;


    }







    // 2. GET SALES DATA


    const {
      data: sales,
      error: salesError

    } = await supabase

      .from("sales_records")

      .select("material, quantity");






    console.log(
      "SALES DATA:",
      sales
    );


    console.log(
      "SALES ERROR:",
      salesError
    );






    if(salesError){


      alert(
        salesError.message
      );


      return;


    }









    // 3. CREATE STOCK MAP


    const stockMap:{[key:string]:number} = {};






    productions?.forEach((item)=>{


      if(!stockMap[item.material]){


        stockMap[item.material] = 0;


      }




      stockMap[item.material] += Number(
        item.quantity
      );



    });









    sales?.forEach((item)=>{


      if(!stockMap[item.material]){


        stockMap[item.material] = 0;


      }





      stockMap[item.material] -= Number(
        item.quantity
      );



    });






    // 4. FINAL STOCK ARRAY


    const finalStock = Object.keys(stockMap)

      .filter(
        material => stockMap[material] > 0
      )

      .map(material=>({


        material,

        quantity:stockMap[material]


      }));






    console.log(
      "FINAL STOCK:",
      finalStock
    );




    // 5. DELETE OLD STOCK COMPLETELY


    const {
      error:deleteError

    } = await supabase

      .from("stock_records")

      .delete()

      .gte(
        "created_at",
        "2000-01-01"
      );






    console.log(
      "DELETE ERROR:",
      deleteError
    );






    if(deleteError){


      alert(
        deleteError.message
      );


      return;


    }









    // 6. INSERT NEW STOCK


    if(finalStock.length > 0){



      const {
        error:insertError

      } = await supabase

        .from("stock_records")

        .insert(
          finalStock
        );






      console.log(
        "INSERT ERROR:",
        insertError
      );






      if(insertError){


        alert(
          insertError.message
        );


        return;


      }



    }






    alert(
      "Stock Sync Completed ✅"
    );



  }









  return (


    <div className="rounded-2xl bg-white p-6 shadow">


      <h2 className="text-xl font-bold">

        Stock Sync

      </h2>




      <p className="mt-2 text-gray-500">

        Production - Sales నుంచి stock rebuild చేయండి

      </p>






      <button


        onClick={()=>{


          console.log(
            "SYNC BUTTON CLICKED"
          );


          syncStock();


        }}



        className="mt-4 rounded-xl bg-orange-500 px-5 py-3 text-white font-semibold"


      >

        Sync Stock

      </button>



    </div>


  );


}




export default StockSync;