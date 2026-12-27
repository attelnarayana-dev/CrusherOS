import StockSummary from "../components/StockSummary";


function Stock(){


  return (

    <div className="space-y-8">


      <div className="rounded-2xl bg-white p-8 shadow-xl">


        <h1 className="text-3xl font-bold">

          స్టాక్ (Stock)

        </h1>


        <p className="mt-2 text-gray-600">

          Crusher material stock management

        </p>


      </div>





      <StockSummary />



    </div>

  );

}


export default Stock;