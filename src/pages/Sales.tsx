import SalesForm from "../components/SalesForm";
import SalesHistory from "../components/SalesHistory";


function Sales(){


  function refresh(){

    console.log("Sales saved");

  }



  return (

    <div className="space-y-8">


      <div className="rounded-2xl bg-white p-8 shadow-xl">


        <h1 className="text-3xl font-bold">

          అమ్మకాలు (Sales)

        </h1>



        <p className="mt-2 text-gray-600">

          Sales management

        </p>


      </div>





      <SalesForm

        onSave={refresh}

      />





      <SalesHistory />



    </div>

  );

}


export default Sales;