(function attachBillHelpers(global) {
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInr(amount) {
    const num = Number(amount || 0);
    const hasDecimals = Math.abs(num - Math.round(num)) > 0.001;
    return (
      '₹' +
      num.toLocaleString('en-IN', {
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: 2,
      })
    );
  }

  function todayIsoDate() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function formatBillDate(val) {
    const raw = val || todayIsoDate();
    const parts = String(raw).split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : raw;
  }

  function extractBillAmounts(c) {
    let billing = null;
    const serverProduct = Number(c.product_amount ?? 0);
    const serverTotal = Number(c.total_amount ?? 0);
    const serverService = Number(c.service_charge ?? 0);
    const serverAdvance = Number(c.advance_amount ?? 0);

    if (serverTotal > 0 || serverProduct > 0 || serverService > 0 || serverAdvance > 0) {
      billing = {
        product_amount: serverProduct,
        gst_percent: Number(c.gst_percent ?? 0),
        gst_amount: Number(c.gst_amount ?? 0),
        service_charge: serverService,
        total_amount: serverTotal,
        advance_amount: serverAdvance,
        remaining_amount: Number(c.remaining_amount ?? Math.max(0, serverTotal - serverAdvance)),
      };
    } else {
      try {
        const cache = JSON.parse(localStorage.getItem('yogi_billing_cache_v1') || '{}') || {};
        const cached = cache[String(c.chalan_id)];
        if (cached && (Number(cached.total_amount || 0) > 0 || Number(cached.product_amount || 0) > 0)) {
          billing = {
            product_amount: Number(cached.product_amount || 0),
            gst_percent: Number(cached.gst_percent || 0),
            gst_amount: Number(cached.gst_amount || 0),
            service_charge: Number(cached.service_charge || 0),
            total_amount: Number(cached.total_amount || 0),
            advance_amount: Number(cached.advance_amount || 0),
            remaining_amount: Number(cached.remaining_amount || 0),
          };
        }
      } catch {}
    }

    if (!billing) {
      const legacyCosting = Number(c.costing || 0);
      billing = {
        product_amount: legacyCosting,
        gst_percent: 0,
        gst_amount: 0,
        service_charge: 0,
        total_amount: legacyCosting,
        advance_amount: 0,
        remaining_amount: legacyCosting,
      };
    }

    return billing;
  }

  function buildOrthopaedicBillHtml(c) {
    const b = extractBillAmounts(c);
    const productAmt = Number(b.product_amount || 0);
    const gstPct = Number(b.gst_percent || 0);
    const gstAmt = Number(b.gst_amount || 0);
    const serviceAmt = Number(b.service_charge || 0);
    const subtotalAmt = Number((productAmt + serviceAmt).toFixed(2));
    const totalAmt = Number(b.total_amount || c.costing || 0);
    const advanceAmt = Number(b.advance_amount || 0);
    const remainingAmt = Number(b.remaining_amount ?? Math.max(0, totalAmt - advanceAmt));
    const isPaidInFull = totalAmt > 0 && remainingAmt <= 0;

    const itemRows = [
      {
        no: '01',
        desc: c.problem_type || 'Orthopaedic Appliance / Support',
        note: c.remark || '',
        rate: productAmt,
        qty: 1,
        total: productAmt,
      },
    ];
    if (serviceAmt > 0) {
      itemRows.push({
        no: '02',
        desc: 'Service & Custom Fitting Charge',
        note: c.doc_name ? `Prescribed by ${c.doc_name}` : '',
        rate: serviceAmt,
        qty: 1,
        total: serviceAmt,
      });
    }

    const spacerRowsNeeded = Math.max(0, 4 - itemRows.length);

    return `
      <div class="max-w-[780px] mx-auto bg-white border border-slate-300 shadow-sm overflow-hidden text-slate-900">
        <!-- Dark Surgical Teal Top Header Band -->
        <div class="relative px-8 py-7 flex items-center justify-between gap-4 overflow-hidden" style="background-color:#0f2a2e; color:#ffffff;">
          <div class="absolute -top-6 left-1/2 -translate-x-1/2 w-24 h-12 rounded-b-full opacity-70 pointer-events-none" style="background-color:#267367;"></div>
          <div class="absolute -top-3 -right-3 w-28 h-10 rounded-bl-2xl border border-white/25 pointer-events-none"></div>

          <div class="relative z-10">
            <h2 class="text-4xl font-bold tracking-tight text-white" style="font-family: Georgia, 'Times New Roman', serif;">Invoice</h2>
            <p class="text-[11px] text-teal-200/85 tracking-wider uppercase mt-1">Orthopaedic Medical Shop · Patient Bill</p>
          </div>

          <div class="relative z-10 flex items-center gap-3 text-right">
            <div class="w-11 h-11 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0 shadow-sm">
              <img src="../assets/image.png" alt="Yogi Orthopaedic Logo" class="w-10 h-10 object-contain rounded-full">
            </div>
            <div class="text-left">
              <p class="text-sm font-bold tracking-[0.14em] text-white uppercase leading-tight">YOGI ORTHOPAEDIC</p>
              <p class="text-[11px] text-teal-200/80">Appliances & Care Shop</p>
            </div>
          </div>
        </div>

        <!-- Warm Terracotta Divider Stripe -->
        <div class="w-full h-2" style="background-color:#9a4224;"></div>

        <!-- Bill To & Invoice Metadata -->
        <div class="px-8 pt-7 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div class="space-y-1 max-w-sm">
            <p class="text-lg font-bold text-[#0f2a2e]">Bill to</p>
            <p class="text-base font-bold text-slate-900">${escapeHtml(c.name)}</p>
            ${c.address || c.city ? `<p class="text-xs text-slate-600 leading-relaxed">${escapeHtml([c.address, c.city].filter(Boolean).join(', '))}</p>` : ''}
            <p class="text-xs text-slate-600">
              ${escapeHtml(c.mobile ? `Mobile: ${c.mobile}` : 'Mobile: —')}${c.age ? ` · Age: ${escapeHtml(c.age)} yrs` : ''}${c.gender ? ` (${escapeHtml(c.gender)})` : ''}
            </p>
            ${c.doc_name ? `<p class="text-xs font-medium text-slate-700">Doctor: ${escapeHtml(c.doc_name)}</p>` : ''}
          </div>

          <div class="text-xs space-y-1.5 sm:min-w-[200px]">
            <div class="flex items-center justify-between gap-6">
              <span class="font-bold text-slate-800">Invoice#</span>
              <span class="text-slate-700 font-medium">BILL-${escapeHtml(c.chalan_id)}</span>
            </div>
            <div class="flex items-center justify-between gap-6">
              <span class="font-bold text-slate-800">Chalan#</span>
              <span class="text-slate-700 font-medium">#${escapeHtml(c.chalan_id)}</span>
            </div>
            <div class="flex items-center justify-between gap-6">
              <span class="font-bold text-slate-800">Date</span>
              <span class="text-slate-700 font-medium">${escapeHtml(formatBillDate(c.date))}</span>
            </div>
            ${c.set_remind_date ? `
            <div class="flex items-center justify-between gap-6">
              <span class="font-bold text-slate-800">Follow-up</span>
              <span class="text-slate-700 font-medium">${escapeHtml(formatBillDate(c.set_remind_date))}</span>
            </div>` : ''}
          </div>
        </div>

        <!-- Structured Boxed Line-Items Table -->
        <div class="px-8">
          <table class="w-full text-xs border-collapse border border-slate-800">
            <thead>
              <tr class="border-b border-slate-800 text-slate-900 font-bold bg-slate-50">
                <th class="px-3 py-2.5 text-left border-r border-slate-800 w-12">No.</th>
                <th class="px-3 py-2.5 text-left border-r border-slate-800">Item Description</th>
                <th class="px-3 py-2.5 text-right border-r border-slate-800 w-24">Rate</th>
                <th class="px-3 py-2.5 text-center border-r border-slate-800 w-14">Qty.</th>
                <th class="px-3 py-2.5 text-right w-28">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemRows.map(row => `
                <tr class="align-top">
                  <td class="px-3 py-3 border-r border-slate-800 font-medium text-slate-700">${row.no}</td>
                  <td class="px-3 py-3 border-r border-slate-800">
                    <p class="font-semibold text-slate-900">${escapeHtml(row.desc)}</p>
                    ${row.note ? `<p class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(row.note)}</p>` : ''}
                  </td>
                  <td class="px-3 py-3 border-r border-slate-800 text-right text-slate-800">${formatInr(row.rate)}</td>
                  <td class="px-3 py-3 border-r border-slate-800 text-center text-slate-800">${row.qty}</td>
                  <td class="px-3 py-3 text-right font-semibold text-slate-900">${formatInr(row.total)}</td>
                </tr>
              `).join('')}
              ${Array.from({ length: spacerRowsNeeded }).map(() => `
                <tr>
                  <td class="px-3 py-4 border-r border-slate-800">&nbsp;</td>
                  <td class="px-3 py-4 border-r border-slate-800">&nbsp;</td>
                  <td class="px-3 py-4 border-r border-slate-800">&nbsp;</td>
                  <td class="px-3 py-4 border-r border-slate-800">&nbsp;</td>
                  <td class="px-3 py-4">&nbsp;</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Lower Summary: Payment Info + Terms (Left) | Boxed Totals + Sign (Right) -->
        <div class="px-8 pb-8 grid sm:grid-cols-2 gap-6 items-start">
          <div class="pt-5 space-y-5 text-xs">
            <div>
              <p class="font-bold text-[#0f2a2e] text-sm mb-2">Payment Info</p>
              <div class="space-y-1 text-slate-700">
                <div class="flex gap-4">
                  <span class="w-24 text-slate-500 font-medium">Chalan No.</span>
                  <span class="font-semibold text-slate-900">#${escapeHtml(c.chalan_id)}</span>
                </div>
                <div class="flex gap-4">
                  <span class="w-24 text-slate-500 font-medium">Patient Name</span>
                  <span class="font-semibold text-slate-900">${escapeHtml(c.name)}</span>
                </div>
                <div class="flex gap-4">
                  <span class="w-24 text-slate-500 font-medium">Bill Status</span>
                  <span class="font-bold ${isPaidInFull ? 'text-emerald-700' : 'text-amber-700'}">
                    ${isPaidInFull ? 'PAID IN FULL' : (advanceAmt > 0 ? 'ADVANCE PAID · BALANCE DUE' : 'PAYMENT DUE')}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <p class="font-bold text-[#0f2a2e] text-sm mb-1.5">Terms & Condition</p>
              <p class="text-[11px] text-slate-600 leading-relaxed max-w-xs">
                Custom orthopaedic appliances and supports once fitted are non-returnable. Please bring this invoice during follow-up visits.
              </p>
            </div>
          </div>

          <div>
            <table class="w-full text-xs border-collapse border border-t-0 border-slate-800">
              <tbody>
                <tr>
                  <td class="px-3 py-2 text-slate-700 border-r border-slate-800">Subtotal</td>
                  <td class="px-3 py-2 text-right font-semibold text-slate-900 w-28">${formatInr(subtotalAmt)}</td>
                </tr>
                <tr>
                  <td class="px-3 py-2 text-slate-700 border-r border-slate-800">GST (${gstPct}%)</td>
                  <td class="px-3 py-2 text-right font-semibold text-slate-900">${formatInr(gstAmt)}</td>
                </tr>
                <tr class="border-t border-slate-300 bg-slate-50">
                  <td class="px-3 py-2 font-bold text-slate-900 border-r border-slate-800">Total Amount</td>
                  <td class="px-3 py-2 text-right font-bold text-slate-900">${formatInr(totalAmt)}</td>
                </tr>
                <tr>
                  <td class="px-3 py-2 text-emerald-700 font-medium border-r border-slate-800">Less: Advance</td>
                  <td class="px-3 py-2 text-right font-semibold text-emerald-700">- ${formatInr(advanceAmt)}</td>
                </tr>
                <tr class="border-t-2 border-slate-800 bg-slate-50 font-bold text-sm">
                  <td class="px-3 py-2.5 text-[#0f2a2e] border-r border-slate-800">Remaining Due</td>
                  <td class="px-3 py-2.5 text-right text-[#0f766e]">${formatInr(remainingAmt)}</td>
                </tr>
              </tbody>
            </table>

            <div class="pt-14 text-center sm:text-right pr-2">
              <div class="w-44 border-b border-slate-800 mb-1.5 sm:ml-auto mx-auto"></div>
              <p class="text-xs font-semibold text-slate-800">Authorised Sign</p>
            </div>
          </div>
        </div>

        <!-- Bottom Terracotta Stripe + Dark Surgical Teal Footer -->
        <div class="w-full h-1.5" style="background-color:#9a4224;"></div>
        <div class="px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-200" style="background-color:#0f2a2e;">
          <div>
            <p class="font-semibold text-white">Yogi Orthopaedic Appliances & Medical Shop</p>
            <p class="text-[11px] text-teal-200/80">Braces · Splints · Custom Prosthetics · Rehab Aids</p>
          </div>
          <div class="sm:text-right text-[11px] text-teal-200/85">
            <p>Patient Billing Copy · Chalan #${escapeHtml(c.chalan_id)}</p>
            <p>Currency: ₹ INR</p>
          </div>
        </div>
      </div>
    `;
  }

  global.extractBillAmounts = extractBillAmounts;
  global.buildOrthopaedicBillHtml = buildOrthopaedicBillHtml;
})(window);
