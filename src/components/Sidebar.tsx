import { supabase } from "../lib/supabase";

type SidebarProps = {

  activeMenu:string;

  setActiveMenu:(menu:string)=>void;

};




function Sidebar({

  activeMenu,

  setActiveMenu

}:SidebarProps){



    const menu = [

"డాష్‌బోర్డ్",

"ఉత్పత్తి",

"స్టాక్",

"అమ్మకాలు",

"ఖర్చులు",

"డీజిల్",

"స్పేర్ ఇన్వెంటరీ",

"స్పేర్ హిస్టరీ",

"కస్టమర్స్",

"కస్టమర్ డైలీ రిపోర్ట్స్",

"రిపోర్ట్స్",

"సెట్టింగ్స్"

];




  return (


<aside className="min-h-screen w-64 bg-sky-500 p-6 
text-white">


      <h1 className="text-2xl font-bold">

        CrusherOS

      </h1>




      <p className="mt-2 text-sm text-zinc-400">

        స్టోన్ క్రషర్ మేనేజ్‌మెంట్

      </p>





      <nav className="mt-8 space-y-3">



        {

          menu.map((item)=>(


            <button


              key={item}



              onClick={()=>setActiveMenu(item)}



              className={`

              w-full rounded-xl px-4 py-3 text-left transition


              ${

               activeMenu === item
  ? "bg-sky-300 text-sky-950 shadow-sm"
  : "hover:bg-sky-300/60"

              }


              `}



            >


              {item}


            </button>


          ))

        }



      </nav>

      <div className="crusher-sidebar-logout-wrap">
        <button
          type="button"
          className="crusher-sidebar-logout"
          onClick={async () => {
            const confirmed = window.confirm("లాగ్ అవుట్ చేయాలా?");

            if (!confirmed) return;

            await supabase.auth.signOut();

            window.location.reload();
          }}
        >
          <span>↪</span>
          <span>Logout</span>
        </button>
      </div>

    </aside>


  );

}



export default Sidebar;
