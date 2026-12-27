import DailyReport from "../components/reports/DailyReport";

function Reports() {
  return (
    <div className="min-h-screen bg-zinc-100">

      {/* PAGE HEADER */}

      <div className="border-b bg-white px-6 py-5 shadow-sm">

        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 md:flex-row md:items-center">

          <div>

            <h1 className="text-2xl font-extrabold text-zinc-900">
              📊 నివేదికలు
            </h1>

            <p className="mt-1 text-sm text-zinc-500">
              మీ క్రషర్ వ్యాపారానికి సంబంధించిన రోజువారీ నివేదిక
            </p>

          </div>


          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-zinc-900 px-5 py-3 font-semibold text-white transition hover:bg-zinc-800"
            >
              🖨️ ప్రింట్ / PDF
            </button>


            <button
              type="button"
              onClick={() =>
                alert(
                  "WhatsApp Daily Report module త్వరలో databaseతో connect అవుతుంది."
                )
              }
              className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
            >
              📱 WhatsApp Report
            </button>

          </div>

        </div>

      </div>


      {/* DAILY REPORT */}

      <DailyReport />

    </div>
  );
}

export default Reports;
