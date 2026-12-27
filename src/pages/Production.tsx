import ProductionForm from "../components/ProductionForm";
import ProductionHistory from "../components/ProductionHistory";


function Production(){


  function refresh(){

    console.log("Production saved");

  }



  return (

    <div className="space-y-8">


      <div className="rounded-2xl bg-white p-8 shadow-xl">

        <h1 className="text-3xl font-bold">
          ఉత్పత్తి (Production)
        </h1>


        <p className="mt-2 text-gray-600">
          Daily production management
        </p>


      </div>




      <ProductionForm

        onSave={refresh}

      />



      <ProductionHistory />



    </div>

  );

}


export default Production;