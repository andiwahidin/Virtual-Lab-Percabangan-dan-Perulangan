import { ExecutionStep, TopicId, TopicParams } from '../types/lab';

interface FlowchartCanvasProps {
  topicId: TopicId;
  params: TopicParams;
  currentStep: ExecutionStep;
}

export function FlowchartCanvas({
  topicId,
  params,
  currentStep,
}: FlowchartCanvasProps) {
  const activeNode = currentStep.nodeId;
  const activeEdge = currentStep.edgeId;

  const nodeStyle = (id: string, isDecision = false) => {
    const isActive = activeNode === id;
    if (isActive) {
      if (isDecision && currentStep.conditionResult === true) {
        return { fill: '#ecfdf5', stroke: '#059669', strokeWidth: 2.5, text: '#065f46' };
      }
      if (isDecision && currentStep.conditionResult === false) {
        return { fill: '#fff1f2', stroke: '#e11d48', strokeWidth: 2.5, text: '#9f1239' };
      }
      return { fill: '#e0f2fe', stroke: '#0284c7', strokeWidth: 2.5, text: '#0c4a6e' };
    }
    return { fill: '#ffffff', stroke: '#cbd5e1', strokeWidth: 1.5, text: '#334155' };
  };

  const edgeProps = (id: string, semantic?: 'true' | 'false') => {
    const isActive = activeEdge === id;
    let stroke = '#94a3b8';
    if (isActive) {
      stroke = semantic === 'true' ? '#059669' : semantic === 'false' ? '#e11d48' : '#0284c7';
    }
    return {
      stroke,
      strokeWidth: isActive ? 2.6 : 1.5,
      className: isActive ? 'animate-flow-dash' : '',
      markerEnd: isActive
        ? semantic === 'true'
          ? 'url(#arrow-emerald)'
          : semantic === 'false'
          ? 'url(#arrow-rose)'
          : 'url(#arrow-sky)'
        : 'url(#arrow-slate)',
    };
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800">
          Diagram Alir Eksekusi (Real-Time)
        </span>
        <span className="text-xs text-slate-500 font-medium">
          Fase: <span className="text-slate-900 font-semibold">{currentStep.phaseLabel}</span>
        </span>
      </div>

      <div className="p-4 flex items-center justify-center bg-slate-50/40 min-h-[340px]">
        <svg
          viewBox="0 0 420 350"
          className="w-full max-w-[440px] h-auto"
          role="img"
          aria-label={`Diagram alir untuk struktur ${topicId}`}
        >
          <defs>
            <marker id="arrow-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
            </marker>
            <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
            </marker>
            <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
            <marker id="arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48" />
            </marker>
          </defs>

          {topicId === 'if' && (
            <g>
              {/* Edges */}
              <line x1="210" y1="38" x2="210" y2="56" {...edgeProps('start-init')} />
              <line x1="210" y1="96" x2="210" y2="116" {...edgeProps('init-cond')} />
              {/* True branch right */}
              <path d="M 285 154 L 340 154 L 340 202" fill="none" {...edgeProps('cond-true', 'true')} />
              <text x="308" y="146" fontSize="10" fontWeight="600" fill="#059669">YA</text>
              {/* Body to After */}
              <path d="M 340 248 L 340 278 L 280 278" fill="none" {...edgeProps('body-after')} />
              {/* False branch down */}
              <path d="M 135 154 L 88 154 L 88 278 L 140 278" fill="none" {...edgeProps('cond-false', 'false')} />
              <text x="92" y="146" fontSize="10" fontWeight="600" fill="#e11d48">TIDAK</text>
              {/* After to End */}
              <line x1="210" y1="298" x2="210" y2="314" {...edgeProps('after-end')} />

              {/* Start */}
              <rect x="160" y="10" width="100" height="28" rx="14" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="210" y="28" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">Mulai</text>

              {/* Init */}
              <rect x="115" y="58" width="190" height="38" rx="6" fill={nodeStyle('init').fill} stroke={nodeStyle('init').stroke} strokeWidth={nodeStyle('init').strokeWidth} />
              <text x="210" y="81" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init').text}>
                belanja = {params.totalBelanja}, potongan = 0
              </text>

              {/* Decision */}
              <polygon points="210,118 285,154 210,190 135,154" fill={nodeStyle('cond', true).fill} stroke={nodeStyle('cond', true).stroke} strokeWidth={nodeStyle('cond', true).strokeWidth} />
              <text x="210" y="158" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('cond', true).text}>
                belanja &gt;= {params.batasDiskon}?
              </text>

              {/* Body */}
              <rect x="268" y="204" width="144" height="44" rx="6" fill={nodeStyle('body').fill} stroke={nodeStyle('body').stroke} strokeWidth={nodeStyle('body').strokeWidth} />
              <text x="340" y="223" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('body').text}>potongan = 15000</text>
              <text x="340" y="238" textAnchor="middle" fontSize="9.5" fill={nodeStyle('body').text}>Cetak pesan diskon</text>

              {/* After */}
              <rect x="142" y="258" width="136" height="40" rx="6" fill={nodeStyle('after').fill} stroke={nodeStyle('after').stroke} strokeWidth={nodeStyle('after').strokeWidth} />
              <text x="210" y="282" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('after').text}>
                bayar = belanja - potongan
              </text>

              {/* End */}
              <rect x="148" y="316" width="124" height="28" rx="14" fill={nodeStyle('end').fill} stroke={nodeStyle('end').stroke} strokeWidth={nodeStyle('end').strokeWidth} />
              <text x="210" y="334" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('end').text}>Cetak &amp; Selesai</text>
            </g>
          )}

          {topicId === 'if-else' && (
            <g>
              {/* Vertical spine */}
              <line x1="125" y1="34" x2="125" y2="48" {...edgeProps('start-init')} />
              <line x1="125" y1="80" x2="125" y2="94" {...edgeProps('init-cond1')} />
              {/* Cond1 -> True / False */}
              <line x1="195" y1="120" x2="265" y2="120" {...edgeProps('cond1-true', 'true')} />
              <text x="212" y="114" fontSize="9.5" fontWeight="600" fill="#059669">YA</text>
              <line x1="125" y1="146" x2="125" y2="162" {...edgeProps('cond1-false', 'false')} />
              <text x="132" y="157" fontSize="9" fontWeight="600" fill="#e11d48">TIDAK</text>

              {/* Cond2 -> True / False */}
              <line x1="195" y1="188" x2="265" y2="188" {...edgeProps('cond2-true', 'true')} />
              <text x="212" y="182" fontSize="9.5" fontWeight="600" fill="#059669">YA</text>
              <line x1="125" y1="214" x2="125" y2="230" {...edgeProps('cond2-false', 'false')} />
              <text x="132" y="225" fontSize="9" fontWeight="600" fill="#e11d48">TIDAK</text>

              {/* Cond3 -> True / False */}
              <line x1="195" y1="256" x2="265" y2="256" {...edgeProps('cond3-true', 'true')} />
              <text x="212" y="250" fontSize="9.5" fontWeight="600" fill="#059669">YA</text>
              <line x1="125" y1="282" x2="125" y2="298" {...edgeProps('cond3-false', 'false')} />
              <text x="132" y="294" fontSize="9" fontWeight="600" fill="#e11d48">ELSE</text>

              {/* Branches to End */}
              <path d="M 365 120 L 398 120 L 398 320 L 352 320" fill="none" {...edgeProps('branchA-end')} />
              <path d="M 365 188 L 392 188 L 392 320 L 352 320" fill="none" {...edgeProps('branchB-end')} />
              <path d="M 365 256 L 386 256 L 386 320 L 352 320" fill="none" {...edgeProps('branchC-end')} />
              <line x1="185" y1="320" x2="246" y2="320" {...edgeProps('branchD-end')} />

              {/* Start */}
              <rect x="85" y="8" width="80" height="24" rx="12" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="125" y="24" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">Mulai</text>

              {/* Init */}
              <rect x="65" y="50" width="120" height="30" rx="6" fill={nodeStyle('init').fill} stroke={nodeStyle('init').stroke} strokeWidth={nodeStyle('init').strokeWidth} />
              <text x="125" y="69" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init').text}>nilai = {params.nilai}</text>

              {/* Cond 1 */}
              <polygon points="125,95 195,120 125,145 55,120" fill={nodeStyle('cond1', true).fill} stroke={nodeStyle('cond1', true).stroke} strokeWidth={nodeStyle('cond1', true).strokeWidth} />
              <text x="125" y="124" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('cond1', true).text}>nilai &gt;= 85?</text>
              <rect x="267" y="104" width="98" height="32" rx="6" fill={nodeStyle('branchA').fill} stroke={nodeStyle('branchA').stroke} strokeWidth={nodeStyle('branchA').strokeWidth} />
              <text x="316" y="124" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('branchA').text}>predikat = 'A'</text>

              {/* Cond 2 */}
              <polygon points="125,163 195,188 125,213 55,188" fill={nodeStyle('cond2', true).fill} stroke={nodeStyle('cond2', true).stroke} strokeWidth={nodeStyle('cond2', true).strokeWidth} />
              <text x="125" y="192" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('cond2', true).text}>nilai &gt;= 75?</text>
              <rect x="267" y="172" width="98" height="32" rx="6" fill={nodeStyle('branchB').fill} stroke={nodeStyle('branchB').stroke} strokeWidth={nodeStyle('branchB').strokeWidth} />
              <text x="316" y="192" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('branchB').text}>predikat = 'B'</text>

              {/* Cond 3 */}
              <polygon points="125,231 195,256 125,281 55,256" fill={nodeStyle('cond3', true).fill} stroke={nodeStyle('cond3', true).stroke} strokeWidth={nodeStyle('cond3', true).strokeWidth} />
              <text x="125" y="260" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('cond3', true).text}>nilai &gt;= 60?</text>
              <rect x="267" y="240" width="98" height="32" rx="6" fill={nodeStyle('branchC').fill} stroke={nodeStyle('branchC').stroke} strokeWidth={nodeStyle('branchC').strokeWidth} />
              <text x="316" y="260" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('branchC').text}>predikat = 'C'</text>

              {/* Branch D */}
              <rect x="65" y="302" width="120" height="34" rx="6" fill={nodeStyle('branchD').fill} stroke={nodeStyle('branchD').stroke} strokeWidth={nodeStyle('branchD').strokeWidth} />
              <text x="125" y="323" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('branchD').text}>predikat = 'D'</text>

              {/* End */}
              <rect x="248" y="305" width="102" height="30" rx="15" fill={nodeStyle('end').fill} stroke={nodeStyle('end').stroke} strokeWidth={nodeStyle('end').strokeWidth} />
              <text x="299" y="324" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('end').text}>Cetak &amp; Selesai</text>
            </g>
          )}

          {topicId === 'switch-case' && (
            <g>
              <line x1="210" y1="32" x2="210" y2="48" {...edgeProps('start-init')} />
              <line x1="210" y1="80" x2="210" y2="96" {...edgeProps('init-switch')} />

              {/* Switch fan-out */}
              <path d="M 160 124 L 62 124 L 62 178" fill="none" {...edgeProps('switch-case1', 'true')} />
              <path d="M 185 138 L 160 178" fill="none" {...edgeProps('switch-case2', 'true')} />
              <path d="M 235 138 L 260 178" fill="none" {...edgeProps('switch-case3', 'true')} />
              <path d="M 260 124 L 358 124 L 358 178" fill="none" {...edgeProps('switch-default', 'false')} />

              {/* Fall-through horizontal connectors */}
              <line x1="106" y1="208" x2="114" y2="208" {...edgeProps('case1-case2', 'false')} />
              <line x1="204" y1="208" x2="214" y2="208" {...edgeProps('case2-case3', 'false')} />
              <line x1="304" y1="208" x2="314" y2="208" {...edgeProps('case3-default', 'false')} />

              {/* Exit to end */}
              <path d="M 62 238 L 62 314 L 146 314" fill="none" {...edgeProps('case1-end')} />
              <path d="M 160 238 L 160 296 L 195 296 L 195 300" fill="none" {...edgeProps('case2-end')} />
              <path d="M 260 238 L 260 296 L 225 296 L 225 300" fill="none" {...edgeProps('case3-end')} />
              <path d="M 358 238 L 358 314 L 274 314" fill="none" {...edgeProps('default-end')} />

              {/* Start */}
              <rect x="165" y="8" width="90" height="24" rx="12" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="210" y="24" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">Mulai</text>

              {/* Init */}
              <rect x="145" y="50" width="130" height="30" rx="6" fill={nodeStyle('init').fill} stroke={nodeStyle('init').stroke} strokeWidth={nodeStyle('init').strokeWidth} />
              <text x="210" y="69" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init').text}>menu = {params.pilihan}</text>

              {/* Switch Diamond */}
              <polygon points="210,98 272,124 210,150 148,124" fill={nodeStyle('switch', true).fill} stroke={nodeStyle('switch', true).stroke} strokeWidth={nodeStyle('switch', true).strokeWidth} />
              <text x="210" y="128" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('switch', true).text}>switch (menu)</text>

              {/* 4 Case boxes */}
              <rect x="18" y="180" width="88" height="58" rx="6" fill={nodeStyle('case1').fill} stroke={nodeStyle('case1').stroke} strokeWidth={nodeStyle('case1').strokeWidth} />
              <text x="62" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill={nodeStyle('case1').text}>case 1</text>
              <text x="62" y="218" textAnchor="middle" fontSize="9.5" fill={nodeStyle('case1').text}>Nasi Goreng</text>

              <rect x="116" y="180" width="88" height="58" rx="6" fill={nodeStyle('case2').fill} stroke={nodeStyle('case2').stroke} strokeWidth={nodeStyle('case2').strokeWidth} />
              <text x="160" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill={nodeStyle('case2').text}>case 2</text>
              <text x="160" y="218" textAnchor="middle" fontSize="9.5" fill={nodeStyle('case2').text}>Mie Ayam</text>

              <rect x="216" y="180" width="88" height="58" rx="6" fill={nodeStyle('case3').fill} stroke={nodeStyle('case3').stroke} strokeWidth={nodeStyle('case3').strokeWidth} />
              <text x="260" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill={nodeStyle('case3').text}>case 3</text>
              <text x="260" y="218" textAnchor="middle" fontSize="9.5" fill={nodeStyle('case3').text}>Es Teh</text>

              <rect x="316" y="180" width="86" height="58" rx="6" fill={nodeStyle('default').fill} stroke={nodeStyle('default').stroke} strokeWidth={nodeStyle('default').strokeWidth} />
              <text x="359" y="201" textAnchor="middle" fontSize="10" fontWeight="700" fill={nodeStyle('default').text}>default / _</text>
              <text x="359" y="218" textAnchor="middle" fontSize="9.5" fill={nodeStyle('default').text}>Tidak ada</text>

              {!params.pakaiBreak && (
                <text x="210" y="264" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#d97706">
                  Mode Tanpa break (C/C++): eksekusi jatuh ke kanan (fall-through)
                </text>
              )}

              {/* End */}
              <rect x="148" y="300" width="124" height="30" rx="15" fill={nodeStyle('end').fill} stroke={nodeStyle('end').stroke} strokeWidth={nodeStyle('end').strokeWidth} />
              <text x="210" y="319" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('end').text}>Transaksi Selesai</text>
            </g>
          )}

          {topicId === 'for' && (
            <g>
              <line x1="210" y1="30" x2="210" y2="44" {...edgeProps('start-init')} />
              <line x1="210" y1="76" x2="210" y2="90" {...edgeProps('init-init_i')} />
              <line x1="210" y1="122" x2="210" y2="138" {...edgeProps('init_i-cond')} />

              {/* True down to body */}
              <line x1="210" y1="202" x2="210" y2="222" {...edgeProps('cond-true', 'true')} />
              <text x="218" y="215" fontSize="9.5" fontWeight="600" fill="#059669">YA</text>

              {/* Body -> Update -> Loop back to cond */}
              <path d="M 135 246 L 62 246 L 62 214" fill="none" {...edgeProps('body-update')} />
              <path d="M 62 174 L 62 170 L 136 170" fill="none" {...edgeProps('update-cond')} />

              {/* False right to End */}
              <path d="M 284 170 L 352 170 L 352 308 L 280 308" fill="none" {...edgeProps('cond-false', 'false')} />
              <text x="294" y="162" fontSize="9.5" fontWeight="600" fill="#e11d48">TIDAK (Stop)</text>

              {/* Start */}
              <rect x="165" y="6" width="90" height="24" rx="12" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="210" y="22" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">Mulai</text>

              {/* Init total */}
              <rect x="145" y="46" width="130" height="30" rx="6" fill={nodeStyle('init').fill} stroke={nodeStyle('init').stroke} strokeWidth={nodeStyle('init').strokeWidth} />
              <text x="210" y="65" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init').text}>total = 0</text>

              {/* Init i */}
              <rect x="140" y="92" width="140" height="30" rx="6" fill={nodeStyle('init_i').fill} stroke={nodeStyle('init_i').stroke} strokeWidth={nodeStyle('init_i').strokeWidth} />
              <text x="210" y="111" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init_i').text}>Inisialisasi: i = {params.awal}</text>

              {/* Cond */}
              <polygon points="210,140 284,170 210,200 136,170" fill={nodeStyle('cond', true).fill} stroke={nodeStyle('cond', true).stroke} strokeWidth={nodeStyle('cond', true).strokeWidth} />
              <text x="210" y="174" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('cond', true).text}>i &lt;= {params.batas}?</text>

              {/* Body */}
              <rect x="135" y="224" width="150" height="44" rx="6" fill={nodeStyle('body').fill} stroke={nodeStyle('body').stroke} strokeWidth={nodeStyle('body').strokeWidth} />
              <text x="210" y="243" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('body').text}>total = total + i</text>
              <text x="210" y="258" textAnchor="middle" fontSize="9.5" fill={nodeStyle('body').text}>Cetak i &amp; total</text>

              {/* Update */}
              <rect x="14" y="174" width="96" height="38" rx="6" fill={nodeStyle('update').fill} stroke={nodeStyle('update').stroke} strokeWidth={nodeStyle('update').strokeWidth} />
              <text x="62" y="191" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={nodeStyle('update').text}>Update</text>
              <text x="62" y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={nodeStyle('update').text}>i += {params.langkah}</text>

              {/* End */}
              <rect x="142" y="294" width="136" height="30" rx="15" fill={nodeStyle('end').fill} stroke={nodeStyle('end').stroke} strokeWidth={nodeStyle('end').strokeWidth} />
              <text x="210" y="313" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('end').text}>Cetak Hasil &amp; Selesai</text>
            </g>
          )}

          {topicId === 'while' && (
            <g>
              <line x1="210" y1="34" x2="210" y2="52" {...edgeProps('start-init')} />
              <line x1="210" y1="90" x2="210" y2="112" {...edgeProps('init-cond')} />

              {/* True down to body */}
              <line x1="210" y1="184" x2="210" y2="210" {...edgeProps('cond-true', 'true')} />
              <text x="218" y="201" fontSize="9.5" fontWeight="600" fill="#059669">YA (Masuk)</text>

              {/* Loop back left */}
              <path d="M 130 238 L 62 238 L 62 148 L 130 148" fill="none" {...edgeProps('body-cond')} />
              <text x="68" y="196" fontSize="9.5" fontWeight="600" fill="#0284c7">Ulangi</text>

              {/* False right to End */}
              <path d="M 290 148 L 356 148 L 356 308 L 280 308" fill="none" {...edgeProps('cond-false', 'false')} />
              <text x="296" y="140" fontSize="9.5" fontWeight="600" fill="#e11d48">TIDAK</text>

              {/* Start */}
              <rect x="165" y="8" width="90" height="26" rx="13" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="210" y="25" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">Mulai</text>

              {/* Init */}
              <rect x="115" y="54" width="190" height="36" rx="6" fill={nodeStyle('init').fill} stroke={nodeStyle('init').stroke} strokeWidth={nodeStyle('init').strokeWidth} />
              <text x="210" y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init').text}>
                air = {params.isiAwal}, putaran = 0
              </text>

              {/* Cond (Pre-test) */}
              <polygon points="210,114 290,148 210,182 130,148" fill={nodeStyle('cond', true).fill} stroke={nodeStyle('cond', true).stroke} strokeWidth={nodeStyle('cond', true).strokeWidth} />
              <text x="210" y="145" textAnchor="middle" fontSize="9.5" fill={nodeStyle('cond', true).text}>Pre-Test</text>
              <text x="210" y="159" textAnchor="middle" fontSize="11" fontWeight="700" fill={nodeStyle('cond', true).text}>air &lt; {params.kapasitas}?</text>

              {/* Body */}
              <rect x="130" y="212" width="160" height="52" rx="6" fill={nodeStyle('body').fill} stroke={nodeStyle('body').stroke} strokeWidth={nodeStyle('body').strokeWidth} />
              <text x="210" y="233" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('body').text}>air = air + {params.debit}</text>
              <text x="210" y="250" textAnchor="middle" fontSize="10" fill={nodeStyle('body').text}>putaran++, Cetak air</text>

              {/* End */}
              <rect x="142" y="294" width="136" height="30" rx="15" fill={nodeStyle('end').fill} stroke={nodeStyle('end').stroke} strokeWidth={nodeStyle('end').strokeWidth} />
              <text x="210" y="313" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('end').text}>Cetak &amp; Selesai</text>
            </g>
          )}

          {topicId === 'do-while' && (
            <g>
              <line x1="210" y1="34" x2="210" y2="52" {...edgeProps('start-init')} />
              <line x1="210" y1="88" x2="210" y2="112" {...edgeProps('init-body')} />
              <line x1="210" y1="166" x2="210" y2="192" {...edgeProps('body-cond')} />

              {/* True loop back up to body */}
              <path d="M 126 226 L 56 226 L 56 138 L 128 138" fill="none" {...edgeProps('cond-true', 'true')} />
              <text x="64" y="182" fontSize="9.5" fontWeight="600" fill="#059669">YA (Ulangi)</text>

              {/* False down to End */}
              <line x1="210" y1="262" x2="210" y2="294" {...edgeProps('cond-false', 'false')} />
              <text x="218" y="282" fontSize="9.5" fontWeight="600" fill="#e11d48">TIDAK (Keluar)</text>

              {/* Start */}
              <rect x="165" y="8" width="90" height="26" rx="13" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="210" y="25" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">Mulai</text>

              {/* Init */}
              <rect x="115" y="54" width="190" height="34" rx="6" fill={nodeStyle('init').fill} stroke={nodeStyle('init').stroke} strokeWidth={nodeStyle('init').strokeWidth} />
              <text x="210" y="75" textAnchor="middle" fontSize="11" fontWeight="600" fill={nodeStyle('init').text}>
                energi = {params.energiAwal}, sesi = 0
              </text>

              {/* Body FIRST (Post-test characteristic!) */}
              <rect x="128" y="114" width="164" height="52" rx="6" fill={nodeStyle('body').fill} stroke={nodeStyle('body').stroke} strokeWidth={nodeStyle('body').strokeWidth} />
              <text x="210" y="135" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('body').text}>energi += {params.tambahEnergi}, sesi++</text>
              <text x="210" y="152" textAnchor="middle" fontSize="9.5" fill={nodeStyle('body').text}>Jalan minimal 1 kali (do)</text>

              {/* Cond at bottom */}
              <polygon points="210,194 294,226 210,258 126,226" fill={nodeStyle('cond', true).fill} stroke={nodeStyle('cond', true).stroke} strokeWidth={nodeStyle('cond', true).strokeWidth} />
              <text x="210" y="222" textAnchor="middle" fontSize="9.5" fill={nodeStyle('cond', true).text}>Post-Test</text>
              <text x="210" y="236" textAnchor="middle" fontSize="11" fontWeight="700" fill={nodeStyle('cond', true).text}>energi &lt; {params.targetEnergi}?</text>

              {/* End */}
              <rect x="142" y="296" width="136" height="30" rx="15" fill={nodeStyle('end').fill} stroke={nodeStyle('end').stroke} strokeWidth={nodeStyle('end').strokeWidth} />
              <text x="210" y="315" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={nodeStyle('end').text}>Cetak &amp; Selesai</text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
