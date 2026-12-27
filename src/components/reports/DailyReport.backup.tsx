
function DailyReport() {
  return (
    <div className="mx-auto max-w-6xl p-6">

      <div className="rounded-2xl bg-white p-8 shadow-xl">

        <div className="border-b-4 border-orange-500 pb-6">

          <div className="flex items-center justify-between">

            <div>
              <h1 className="text-3xl font-extrabold">
                CRUSHEROS
              </h1>

              <p className="mt-1 text-sm text-zinc-500">
                క్రషర్ వ్యాపార నిర్వహణ వ్యవస్థ
              </p>
            </div>

            <div className="text-right">

              <h2 className="text-2xl font-bold">
                రోజువారీ వ్యాపార నివేదిక
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                తేదీ: 20 ఆగస్టు 2026
              </p>

            </div>

          </div>

        </div>


        {/* 1. PRODUCTION */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            🏭 1. ఈరోజు ఉత్పత్తి
          </h2>

          <table className="w-full border-collapse">

            <thead>
              <tr className="bg-zinc-900 text-white">

                <th className="p-3 text-left">
                  మెటీరియల్
                </th>

                <th className="p-3 text-right">
                  పరిమాణం
                </th>

              </tr>
            </thead>

            <tbody>

              <tr className="border-b">
                <td className="p-3">
                  20 MM
                </td>

                <td className="p-3 text-right">
                  120 టన్నులు
                </td>
              </tr>

              <tr className="border-b">
                <td className="p-3">
                  40 MM
                </td>

                <td className="p-3 text-right">
                  80 టన్నులు
                </td>
              </tr>

              <tr className="bg-zinc-50 font-bold">
                <td className="p-3">
                  మొత్తం ఉత్పత్తి
                </td>

                <td className="p-3 text-right">
                  200 టన్నులు
                </td>
              </tr>

            </tbody>

          </table>

        </section>


        {/* 2. CUSTOMER SALES */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            👥 2. కస్టమర్ అమ్మకాలు
          </h2>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[900px] border-collapse">

              <thead>

                <tr className="bg-zinc-900 text-white">

                  <th className="p-3 text-left">
                    కస్టమర్ పేరు
                  </th>

                  <th className="p-3 text-left">
                    ఫోన్
                  </th>

                  <th className="p-3 text-left">
                    మెటీరియల్
                  </th>

                  <th className="p-3 text-right">
                    టన్నులు
                  </th>

                  <th className="p-3 text-right">
                    మొత్తం
                  </th>

                  <th className="p-3 text-right">
                    చెల్లించినది
                  </th>

                  <th className="p-3 text-right">
                    బాకీ
                  </th>

                </tr>

              </thead>

              <tbody>

                <tr className="border-b">

                  <td className="p-3">
                    రవి ట్రేడర్స్
                  </td>

                  <td className="p-3">
                    98765XXXXX
                  </td>

                  <td className="p-3">
                    20 MM
                  </td>

                  <td className="p-3 text-right">
                    30
                  </td>

                  <td className="p-3 text-right">
                    ₹45,000
                  </td>

                  <td className="p-3 text-right text-green-600">
                    ₹30,000
                  </td>

                  <td className="p-3 text-right text-red-600">
                    ₹15,000
                  </td>

                </tr>

              </tbody>

            </table>

          </div>

        </section>


        {/* 3. DIESEL */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            ⛽ 3. డీజిల్ వినియోగం
          </h2>

          <table className="w-full border-collapse">

            <thead>

              <tr className="bg-zinc-900 text-white">

                <th className="p-3 text-left">
                  వాహనం
                </th>

                <th className="p-3 text-right">
                  లీటర్లు
                </th>

              </tr>

            </thead>

            <tbody>

              <tr className="border-b">

                <td className="p-3">
                  AP 16 AB 1234
                </td>

                <td className="p-3 text-right">
                  65 లీటర్లు
                </td>

              </tr>

              <tr className="bg-zinc-50 font-bold">

                <td className="p-3">
                  మొత్తం డీజిల్
                </td>

                <td className="p-3 text-right">
                  65 లీటర్లు
                </td>

              </tr>

            </tbody>

          </table>

        </section>


        {/* 4. SPARE USAGE */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            🔧 4. స్పేర్ వినియోగం
          </h2>

          <table className="w-full border-collapse">

            <thead>

              <tr className="bg-zinc-900 text-white">

                <th className="p-3 text-left">
                  వస్తువు పేరు
                </th>

                <th className="p-3 text-left">
                  సైజు
                </th>

                <th className="p-3 text-right">
                  పరిమాణం
                </th>

                <th className="p-3 text-left">
                  యంత్రం / ఉపయోగం
                </th>

              </tr>

            </thead>

            <tbody>

              <tr className="border-b">

                <td className="p-3">
                  బేరింగ్
                </td>

                <td className="p-3">
                  6205
                </td>

                <td className="p-3 text-right">
                  2
                </td>

                <td className="p-3">
                  క్రషర్
                </td>

              </tr>

            </tbody>

          </table>

        </section>


        {/* 5. EXPENSES */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            💸 5. ఖర్చులు
          </h2>

          <table className="w-full border-collapse">

            <thead>

              <tr className="bg-zinc-900 text-white">

                <th className="p-3 text-left">
                  ఖర్చు వివరాలు
                </th>

                <th className="p-3 text-right">
                  మొత్తం
                </th>

              </tr>

            </thead>

            <tbody>

              <tr className="border-b">

                <td className="p-3">
                  విద్యుత్
                </td>

                <td className="p-3 text-right">
                  ₹12,000
                </td>

              </tr>

              <tr className="border-b">

                <td className="p-3">
                  కార్మికులు
                </td>

                <td className="p-3 text-right">
                  ₹18,000
                </td>

              </tr>

              <tr className="bg-zinc-50 font-bold">

                <td className="p-3">
                  మొత్తం ఖర్చులు
                </td>

                <td className="p-3 text-right">
                  ₹30,000
                </td>

              </tr>

            </tbody>

          </table>

        </section>


        {/* 6. STOCK */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            📦 6. ప్రస్తుత స్టాక్
          </h2>

          <table className="w-full border-collapse">

            <thead>

              <tr className="bg-zinc-900 text-white">

                <th className="p-3 text-left">
                  మెటీరియల్
                </th>

                <th className="p-3 text-right">
                  స్టాక్
                </th>

              </tr>

            </thead>

            <tbody>

              <tr className="border-b">

                <td className="p-3">
                  20 MM
                </td>

                <td className="p-3 text-right">
                  90 టన్నులు
                </td>

              </tr>

              <tr className="border-b">

                <td className="p-3">
                  40 MM
                </td>

                <td className="p-3 text-right">
                  60 టన్నులు
                </td>

              </tr>

              <tr className="bg-zinc-50 font-bold">

                <td className="p-3">
                  మొత్తం స్టాక్
                </td>

                <td className="p-3 text-right">
                  150 టన్నులు
                </td>

              </tr>

            </tbody>

          </table>

        </section>


        {/* 7. SUMMARY */}

        <section className="mt-8">

          <h2 className="mb-4 border-b pb-3 text-xl font-bold">
            📈 7. రోజువారీ సారాంశం
          </h2>

          <div className="overflow-hidden rounded-xl border">

            <SummaryRow
              label="మొత్తం అమ్మకాలు"
              value="₹45,000"
            />

            <SummaryRow
              label="చెల్లించిన మొత్తం"
              value="₹30,000"
            />

            <SummaryRow
              label="రావాల్సిన బాకీ"
              value="₹15,000"
              danger
            />

            <SummaryRow
              label="మొత్తం ఖర్చులు"
              value="₹30,000"
            />

            <SummaryRow
              label="ఈరోజు ఉత్పత్తి"
              value="200 టన్నులు"
            />

            <SummaryRow
              label="డీజిల్ వినియోగం"
              value="65 లీటర్లు"
            />

            <SummaryRow
              label="ప్రస్తుత స్టాక్"
              value="150 టన్నులు"
            />

            <div className="flex justify-between bg-orange-50 px-5 py-5">

              <span className="font-bold">
                అంచనా లాభం
              </span>

              <span className="text-xl font-extrabold text-orange-600">
                ₹15,000
              </span>

            </div>

          </div>

        </section>


        {/* FOOTER */}

        <div className="mt-10 border-t pt-6 text-center">

          <div className="font-bold">
            CRUSHEROS
          </div>

          <div className="mt-1 text-sm text-zinc-500">
            మీ క్రషర్ వ్యాపార నిర్వహణ వ్యవస్థ
          </div>

          <div className="mt-3 text-xs text-zinc-400">
            ఈ నివేదిక CrusherOS ద్వారా రూపొందించబడింది
          </div>

        </div>

      </div>

    </div>
  );
}


function SummaryRow({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b px-5 py-4">

      <span className="text-sm font-medium text-zinc-600">
        {label}
      </span>

      <span
        className={
          danger
            ? "font-bold text-red-600"
            : "font-bold text-zinc-900"
        }
      >
        {value}
      </span>

    </div>
  );
}


export default DailyReport;
