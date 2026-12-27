import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


function CustomerManagement(){


  const [customers,setCustomers] = useState<any[]>([]);


  const [customerName,setCustomerName] = useState("");

  const [companyName,setCompanyName] = useState("");

  const [phone,setPhone] = useState("");

  const [address,setAddress] = useState("");



  const [editId,setEditId] = useState<string | null>(null);







  useEffect(()=>{

    loadCustomers();

  },[]);







  async function loadCustomers(){


    const {data,error}=await supabase

      .from("customer_details")

      .select("*")

      .order("created_at",{ascending:false});



    if(error){

      console.log(error.message);

      return;

    }



    setCustomers(data || []);


  }









  async function saveCustomer(){


    if(!customerName || !phone){


      alert("Customer Name and Phone required");


      return;


    }







    if(editId){



      const {error}=await supabase

        .from("customer_details")

        .update({

          customer_name:customerName,

          company_name:companyName,

          phone:phone,

          address:address

        })

        .eq("id",editId);





      if(error){

        alert(error.message);

        return;

      }



    }

    else{


      const {error}=await supabase

        .from("customer_details")

        .insert({

          customer_name:customerName,

          company_name:companyName,

          phone:phone,

          address:address

        });





      if(error){

        alert(error.message);

        return;

      }



    }






    clearForm();

    loadCustomers();



  }








  function clearForm(){


    setCustomerName("");

    setCompanyName("");

    setPhone("");

    setAddress("");

    setEditId(null);


  }









  function editCustomer(customer:any){


    setEditId(customer.id);


    setCustomerName(customer.customer_name);

    setCompanyName(customer.company_name || "");

    setPhone(customer.phone);

    setAddress(customer.address || "");


  }









  async function deleteCustomer(id:string){


    const ok = window.confirm(

      "Delete this customer?"

    );



    if(!ok) return;





    const {error}=await supabase

      .from("customer_details")

      .delete()

      .eq("id",id);





    if(error){

      alert(error.message);

      return;

    }



    loadCustomers();


  }


  return (

    <div className="p-6">


      <h1 className="text-3xl font-bold">

        Customer Management

      </h1>







      {/* ADD CUSTOMER */}



      <div className="mt-6 bg-white shadow rounded-2xl p-6">


        <h2 className="text-xl font-bold mb-4">

          {editId ? "Edit Customer" : "Add Customer"}

        </h2>







        <input

          className="border p-3 w-full mb-3 rounded"

          placeholder="Customer Name"

          value={customerName}

          onChange={(e)=>setCustomerName(e.target.value)}

        />








        <input

          className="border p-3 w-full mb-3 rounded"

          placeholder="Company Name"

          value={companyName}

          onChange={(e)=>setCompanyName(e.target.value)}

        />








        <input

          className="border p-3 w-full mb-3 rounded"

          placeholder="Phone Number"

          value={phone}

          onChange={(e)=>setPhone(e.target.value)}

        />








        <input

          className="border p-3 w-full mb-3 rounded"

          placeholder="Address"

          value={address}

          onChange={(e)=>setAddress(e.target.value)}

        />








        <div className="flex gap-3">


          <button

            onClick={saveCustomer}

            className="bg-green-600 text-white px-5 py-3 rounded-xl"

          >

            {editId ? "Update Customer" : "Save Customer"}

          </button>







          {

            editId &&

            <button

              onClick={clearForm}

              className="bg-gray-500 text-white px-5 py-3 rounded-xl"

            >

              Cancel

            </button>

          }



        </div>



      </div>


      {/* CUSTOMER LIST */}



      <div className="mt-8">


        <h2 className="text-2xl font-bold mb-4">

          Customer List

        </h2>







        {


          customers.map((customer)=>(


            <div

              key={customer.id}

              className="bg-white shadow rounded-2xl p-5 mb-4"

            >





              <h3 className="text-xl font-bold">

                {customer.customer_name}

              </h3>








              <p>

                Company: {customer.company_name || "-"}

              </p>








              <p>

                Phone: {customer.phone}

              </p>








              <p>

                Address: {customer.address || "-"}

              </p>








              <div className="flex gap-3 mt-4">


                <button

                  onClick={()=>editCustomer(customer)}

                  className="bg-blue-600 text-white px-4 py-2 rounded"

                >

                  Edit

                </button>







                <button

                  onClick={()=>deleteCustomer(customer.id)}

                  className="bg-red-600 text-white px-4 py-2 rounded"

                >

                  Delete

                </button>



              </div>







            </div>



          ))



        }





      </div>







    </div>


  );


}




export default CustomerManagement;