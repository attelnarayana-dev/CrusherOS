import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


type Expense = {

  id:string;

  expense_name:string;

  category:string;

  amount:string;

  created_at:string;

};






function ExpenseHistory(){



  const [records,setRecords] = useState<Expense[]>([]);



  const [editExpense,setEditExpense] =

    useState<Expense | null>(null);




  const [loading,setLoading] = useState(false);





  // Search Filters

  const [searchName,setSearchName] = useState("");

  const [searchCategory,setSearchCategory] = useState("");

  const [searchDate,setSearchDate] = useState("");








  useEffect(()=>{


    loadExpenses();


  },[]);









  async function loadExpenses(){



    const {data,error}=await supabase


      .from("expense_records")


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








  async function updateExpense(){



    if(!editExpense) return;




    setLoading(true);





    const {error}=await supabase


      .from("expense_records")


      .update({


        expense_name:

          editExpense.expense_name,



        category:

          editExpense.category,



        amount:

          editExpense.amount


      })


      .eq(

        "id",

        editExpense.id

      );





    setLoading(false);





    if(error){


      alert(error.message);


      return;


    }





    alert("ఖర్చు update అయింది ✅");



    setEditExpense(null);



    loadExpenses();



  }





  async function deleteExpense(id:string){



    const confirmDelete = window.confirm(

      "ఈ ఖర్చు delete చేయాలా?"

    );



    if(!confirmDelete) return;






    const {error}=await supabase


      .from("expense_records")


      .delete()


      .eq(

        "id",

        id

      );






    if(error){


      alert(error.message);


      return;


    }







    setRecords(prev =>

      prev.filter(

        item=>item.id !== id

      )

    );




    alert("ఖర్చు delete అయింది 🗑️");



  }









  const filteredRecords = records.filter((item)=>{



    const nameMatch = item.expense_name


      .toLowerCase()


      .includes(

        searchName.toLowerCase()

      );






    const categoryMatch = item.category


      .toLowerCase()


      .includes(

        searchCategory.toLowerCase()

      );






    const dateMatch = searchDate


      ? item.created_at.startsWith(searchDate)


      : true;







    return (

      nameMatch &&

      categoryMatch &&

      dateMatch

    );



  });









  return (





<div className="mt-8 rounded-2xl bg-white p-6 shadow">





<h2 className="text-xl font-bold">

💸 ఖర్చుల చరిత్ర

</h2>






<p className="mt-1 text-sm text-zinc-500">

అన్ని Expense Records

</p>








<div className="mt-5 flex flex-wrap gap-4">



<input

value={searchName}

onChange={(e)=>

setSearchName(e.target.value)

}

placeholder="🔍 పేరు Search"

className="rounded-xl border p-3"

/>







<input

value={searchCategory}

onChange={(e)=>

setSearchCategory(e.target.value)

}

placeholder="🔍 దేనికి ఖర్చు"

className="rounded-xl border p-3"

/>







<input

type="date"

value={searchDate}

onChange={(e)=>

setSearchDate(e.target.value)

}

className="rounded-xl border p-3"

/>



</div>








<div className="mt-5 overflow-x-auto">



<table className="w-full text-left">



<thead>


<tr className="border-b">


<th className="p-3">
Date
</th>


<th className="p-3">
పేరు
</th>


<th className="p-3">
దేనికి ఖర్చు
</th>


<th className="p-3">
Amount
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

.toLocaleDateString("te-IN")

}


</td>





<td className="p-3 font-medium">

{item.expense_name}

</td>





<td className="p-3">

{item.category}

</td>





<td className="p-3">

₹{item.amount}

</td>





<td className="p-3 space-x-2">



<button

onClick={()=>setEditExpense(item)}

className="rounded-lg bg-blue-500 px-3 py-1 text-white"

>

Edit

</button>







<button

onClick={()=>deleteExpense(item.id)}

className="rounded-lg bg-red-500 px-3 py-1 text-white"

>

🗑 Delete

</button>



</td>




</tr>



))


}



</tbody>



</table>



</div>










{

editExpense && (



<div className="mt-6 rounded-xl border p-5">


<h3 className="text-xl font-bold">

ఖర్చు Edit

</h3>





<div className="mt-4 space-y-3">





<input

value={editExpense.expense_name}

onChange={(e)=>

setEditExpense({

...editExpense,

expense_name:e.target.value

})

}

className="w-full rounded-xl border p-3"

placeholder="పేరు"

/>







<input

value={editExpense.category}

onChange={(e)=>

setEditExpense({

...editExpense,

category:e.target.value

})

}

className="w-full rounded-xl border p-3"

placeholder="దేనికి ఖర్చు"

/>







<input

value={editExpense.amount}

onChange={(e)=>

setEditExpense({

...editExpense,

amount:e.target.value

})

}

className="w-full rounded-xl border p-3"

placeholder="Amount"

/>







<button

onClick={updateExpense}

disabled={loading}

className="rounded-xl bg-green-600 px-5 py-3 text-white"

>


{

loading

?

"Saving..."

:

"Save Changes"

}


</button>







<button

onClick={()=>setEditExpense(null)}

className="ml-3 rounded-xl bg-zinc-400 px-5 py-3 text-white"

>

Cancel

</button>



</div>


</div>



)


}





</div>



);


}



export default ExpenseHistory;