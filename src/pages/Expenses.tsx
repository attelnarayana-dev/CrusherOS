import ExpenseForm from "../components/ExpenseForm";
import ExpenseHistory from "../components/ExpenseHistory";


function Expenses(){


  function refresh(){

    console.log("Expense saved");

  }



  return (

    <div className="space-y-8">


      <div className="rounded-2xl bg-white p-8 shadow-xl">


        <h1 className="text-3xl font-bold">

          ఖర్చులు (Expenses)

        </h1>



        <p className="mt-2 text-gray-600">

          Expense management

        </p>


      </div>





      <ExpenseForm

        onSave={refresh}

      />





      <ExpenseHistory />



    </div>

  );

}


export default Expenses;