import type { Question, TestRecord } from '../lib/types'
import { answerText } from '../lib/review'

function Frac({ n, d }: { n: number; d: number }) {
  return (
    <span className="ka-frac">
      <span className="ka-num">{n}</span>
      <span className="ka-den">{d}</span>
    </span>
  )
}

function Kariert({ rows, eqRows = 0 }: { rows: number; eqRows?: number }) {
  const cols = 34
  return (
    <table className="ka-grid" aria-hidden="true">
      <tbody>
        {Array.from({ length: rows }, (_, r) => (
          <tr key={r}>
            {Array.from({ length: cols }, (_, c) => (
              <td key={c}>{c === 0 && r < eqRows ? '=' : ''}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function VersionPages({
  test,
  versionLabel,
  pageBreakBefore,
}: {
  test: TestRecord
  versionLabel?: string
  pageBreakBefore: boolean
}) {
  const qs: Question[] = test.questions
  const q0 = qs[0] // Aufgabe 1
  const q1 = qs[1] // Aufgabe 2a
  const q2 = qs[2] // Aufgabe 2b
  const q3 = qs[3] // Aufgabe 2c
  const q4 = qs[4] // Aufgabe 2d
  const q5 = qs[5] // Aufgabe 3a
  const q6 = qs[6] // Aufgabe 3b
  const q7 = qs[7] // Aufgabe 3c
  const q8 = qs[8] // Aufgabe 3d
  const q9 = qs[9] // Aufgabe 4a
  const q10 = qs[10] // Aufgabe 4b
  const q11 = qs[11] // Aufgabe 4c
  const q12 = qs[12] // Aufgabe 5a
  const q13 = qs[13] // Aufgabe 5b
  const q14 = qs[14] // Aufgabe 6a
  const q15 = qs[15] // Aufgabe 7

  const m0 = q0?.meta?.kind === 'ka-int-expr' ? q0.meta : null
  const m1 = q1?.meta?.kind === 'ka-expand' ? q1.meta : null
  const m2 = q2?.meta?.kind === 'ka-expand' ? q2.meta : null
  const m3 = q3?.meta?.kind === 'ka-reduce' ? q3.meta : null
  const m4 = q4?.meta?.kind === 'ka-reduce' ? q4.meta : null
  const m5 = q5?.meta?.kind === 'ka-compare' ? q5.meta : null
  const m6 = q6?.meta?.kind === 'ka-compare' ? q6.meta : null
  const m7 = q7?.meta?.kind === 'ka-order' ? q7.meta : null
  const m8 = q8?.meta?.kind === 'ka-line' ? q8.meta : null
  const m9 = q9?.meta?.kind === 'ka-measure' ? q9.meta : null
  const m10 = q10?.meta?.kind === 'ka-measure' ? q10.meta : null
  const m11 = q11?.meta?.kind === 'ka-measure' ? q11.meta : null
  const m12 = q12?.meta?.kind === 'ka-frac-op' ? q12.meta : null
  const m13 = q13?.meta?.kind === 'ka-frac-op' ? q13.meta : null
  const m14 = q14?.meta?.kind === 'ka-frac-op' ? q14.meta : null
  const m15 = q15?.meta?.kind === 'ka-odds' ? q15.meta : null

  const today = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })

  return (
    <div className={pageBreakBefore ? 'ka-doc ka-break' : 'ka-doc'}>
      {/* PAGE 1 */}
      <section className="ka-page">
        <table className="ka-head-tbl">
          <tbody>
            <tr>
              <td style={{ width: '34%' }}>
                <b>Klassenarbeit Nr. 2</b>
                <br />
                <b>Mathematik 6.Klasse</b>
              </td>
              <td style={{ width: '33%' }}>Deutsche Schule Quito</td>
              <td style={{ width: '33%' }}>
                Klasse:{versionLabel ? <span className="ka-ver">{versionLabel}</span> : null}
              </td>
            </tr>
            <tr>
              <td>Name:</td>
              <td>Datum: {today}</td>
              <td>Note:</td>
            </tr>
            <tr>
              <td>Total: 22 Punkte</td>
              <td>Du hast ____ Punkte</td>
              <td rowSpan={2} className="ka-smiley-cell">
                <img src="/ka-smiley.jpg" alt="" className="ka-smiley" />
              </td>
            </tr>
            <tr>
              <td>Unterschrift:</td>
              <td>Durchschnitt:</td>
            </tr>
          </tbody>
        </table>

        {/* Aufgabe 1 */}
        <div className="ka-sec-head">
          <b>Aufgabe 1): Ganze Zahlen</b>
          <b>/ 2 Punkte</b>
        </div>
        <p className="ka-p">Vereinfache und berechne:</p>
        <p className="ka-math-line ka-indent">{m0 ? m0.text : q0?.prompt.de}</p>
        <Kariert rows={5} eqRows={4} />

        {/* Aufgabe 2 */}
        <div className="ka-sec-head ka-mt">
          <b>Aufgabe 2): Brüche erweitern und kürzen</b>
          <b>/ 4 Punkte</b>
        </div>
        {m1 ? (
          <>
            <p className="ka-p">Erweitere mit {m1.factor}:</p>
            <p className="ka-p ka-math-row">
              a)&nbsp;&nbsp;<Frac n={m1.n} d={m1.d} />&nbsp;=
            </p>
          </>
        ) : null}
        {m2 ? (
          <>
            <p className="ka-p">Erweitere mit {m2.factor}:</p>
            <p className="ka-p ka-math-row">
              b)&nbsp;&nbsp;<Frac n={m2.n} d={m2.d} />&nbsp;=
            </p>
          </>
        ) : null}
        <p className="ka-p">Kürze so weit wie möglich:</p>
        <div className="ka-two-col">
          {m3 ? (
            <span className="ka-math-row">
              c)&nbsp;&nbsp;<Frac n={m3.n} d={m3.d} />&nbsp;=
            </span>
          ) : null}
          {m4 ? (
            <span className="ka-math-row">
              d)&nbsp;&nbsp;<Frac n={m4.n} d={m4.d} />&nbsp;=
            </span>
          ) : null}
        </div>

        {/* Aufgabe 3 (a, b) */}
        <div className="ka-sec-head ka-mt">
          <b>Aufgabe 3: Brüche vergleichen und ordnen</b>
          <b>/ 7 Punkte</b>
        </div>
        <p className="ka-p">Vergleiche die folgenden Brüche (&lt;,&gt;,=):</p>
        <div className="ka-two-col">
          {m5 ? (
            <span className="ka-math-row">
              a)&nbsp;&nbsp;<Frac n={m5.n1} d={m5.d1} />
              <span className="ka-cmp-gap" />
              <Frac n={m5.n2} d={m5.d2} />
            </span>
          ) : null}
          {m6 ? (
            <span className="ka-math-row">
              b)&nbsp;&nbsp;<Frac n={m6.n1} d={m6.d1} />
              <span className="ka-cmp-gap" />
              <Frac n={m6.n2} d={m6.d2} />
            </span>
          ) : null}
        </div>
        <Kariert rows={8} />
      </section>

      {/* PAGE 2 */}
      <section className="ka-page ka-break">
        <p className="ka-p">c) Ordne vom kleinsten zum größten Bruch:</p>
        {m7 ? (
          <p className="ka-order-center">
            {m7.fracs.map((item, idx) => (
              <span key={idx}>
                <Frac n={item.n} d={item.d} />
                {idx < m7.fracs.length - 1 ? <span className="ka-semi">;</span> : null}
              </span>
            ))}
          </p>
        ) : null}
        <div className="ka-answer-rule" />

        {m8 ? (
          <>
            <p className="ka-p ka-math-row ka-mt-lg">
              d) Zeichne auf einem Zahlenstrahl die Brüche&nbsp;
              {m8.fracs.map((item, idx) => (
                <span key={idx}>
                  <Frac n={item.n} d={item.d} />
                  {idx === 0 ? <span className="ka-semi">;</span> : idx === 1 ? <span>&nbsp;und&nbsp;</span> : null}
                </span>
              ))}
              &nbsp;ein:
            </p>
            <Kariert rows={9} />
          </>
        ) : null}

        {/* Aufgabe 4 */}
        <div className="ka-sec-head ka-mt-lg">
          <b>Aufgabe 4: Anteile von Größen</b>
          <b>/ 3 Punkte</b>
        </div>
        <p className="ka-p">Berechne:</p>
        {m9 ? (
          <p className="ka-p ka-math-row ka-measure-row">
            a)&nbsp;<Frac n={m9.n} d={m9.d} />&nbsp;von {m9.amount} {m9.unit} =
          </p>
        ) : null}
        {m10 ? (
          <p className="ka-p ka-math-row ka-measure-row">
            b)&nbsp;<Frac n={m10.n} d={m10.d} />&nbsp;von {m10.amount} {m10.unit} =
          </p>
        ) : null}
        {m11 ? (
          <p className="ka-p ka-math-row ka-measure-row">
            c)&nbsp;<Frac n={m11.n} d={m11.d} />&nbsp;von {m11.amount} {m11.unit} =
          </p>
        ) : null}

        {/* Aufgabe 5 */}
        <div className="ka-sec-head ka-mt-lg">
          <b>Aufgabe 5: Gleichnamige Brüche addieren und subtrahieren</b>
          <b>/ 3 Punkte</b>
        </div>
        <div className="ka-two-col">
          {m12 ? (
            <span className="ka-math-row">
              a)&nbsp;&nbsp;<Frac n={m12.n1} d={m12.d1} />&nbsp;+&nbsp;<Frac n={m12.n2} d={m12.d2} />&nbsp;=
            </span>
          ) : null}
          {m13 ? (
            <span className="ka-math-row">
              b)&nbsp;&nbsp;<Frac n={m13.n1} d={m13.d1} />&nbsp;&minus;&nbsp;<Frac n={m13.n2} d={m13.d2} />&nbsp;=
            </span>
          ) : null}
        </div>

        {/* Aufgabe 6 */}
        <div className="ka-sec-head ka-mt-lg">
          <b>Aufgabe 6: Ungleichnamige Brüche addieren</b>
          <b />
        </div>
        {m14 ? (
          <p className="ka-p ka-math-row">
            a)&nbsp;&nbsp;<Frac n={m14.n1} d={m14.d1} />&nbsp;+&nbsp;<Frac n={m14.n2} d={m14.d2} />&nbsp;=
          </p>
        ) : null}
      </section>

      {/* PAGE 3 */}
      <section className="ka-page ka-break">
        <div className="ka-sec-head">
          <b>Aufgabe 7: Löse die Textaufgabe (Rechnung und Antwortsatz).</b>
          <b>/ 3 Punkte</b>
        </div>
        <p className="ka-p">
          Auf dem Weihnachtsbazar der Schule verkaufen zwei sechste Klassen Lose. Auf ihren Schildern steht:
        </p>
        {m15 ? (
          <>
            <div className="ka-signs">
              <div className="ka-sign">
                <div>Supergewinn bei <b>{m15.classA}</b>:</div>
                <div><b>{m15.winsA}</b> Gewinne</div>
                <div>bei {m15.totalA} Losen!!!</div>
              </div>
              <div className="ka-sign">
                <div>Riesenchance bei <b>{m15.classB}</b>:</div>
                <div><b>{m15.winsB}</b> Gewinne</div>
                <div>bei {m15.totalB} Losen!!!</div>
              </div>
            </div>
            <p className="ka-p">
              {m15.speaker} sagt ihrer Freundin: &ldquo;Du musst bei der Klasse {m15.favoredClass} kaufen, da hat man
              die besten Gewinnchancen, weil die mehr Gewinne in der Lostrommel haben.&ldquo; Was meinst du dazu? Bei
              welcher Klasse hat man die besten Gewinnchancen?
            </p>
          </>
        ) : null}
        <Kariert rows={16} />

        <p className="ka-p ka-mt-lg"><b>Hilfe zum Wortschatz</b></p>
        <table className="ka-vocab">
          <tbody>
            <tr><td>das Los, die Lose: el boleto de rifa</td></tr>
            <tr><td>das Schild, die Schilder: el letrero</td></tr>
            <tr><td>der Gewinn, die Gewinne: la ganancia</td></tr>
            <tr><td>die Gewinnchance: la probabilidad de ganar</td></tr>
            <tr><td>die Trommel: la tómbola</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  )
}

function AnswerKeyPage({ versions }: { versions: TestRecord[] }) {
  const labels = [
    'Aufgabe 1',
    'Aufgabe 2a',
    'Aufgabe 2b',
    'Aufgabe 2c',
    'Aufgabe 2d',
    'Aufgabe 3a',
    'Aufgabe 3b',
    'Aufgabe 3c',
    'Aufgabe 3d',
    'Aufgabe 4a',
    'Aufgabe 4b',
    'Aufgabe 4c',
    'Aufgabe 5a',
    'Aufgabe 5b',
    'Aufgabe 6a',
    'Aufgabe 7',
  ]
  return (
    <section className="ka-page ka-break ka-key-page">
      <div className="ka-sec-head">
        <b>Lösungsblatt — Klassenarbeit Nr. 2 (Mathematik 6. Klasse)</b>
        <b>22 Punkte</b>
      </div>
      {versions.map((test, vIdx) => (
        <div key={test.id} className="ka-key-block">
          {versions.length > 1 ? <p className="ka-p"><b>Version {String.fromCharCode(65 + vIdx)}</b></p> : null}
          <table className="ka-key-tbl">
            <tbody>
              {test.questions.map((q, qIdx) => {
                let ans = answerText(q, q.answer, 'de', '')
                if (q.meta?.kind === 'ka-measure') ans = `${ans} ${q.meta.targetUnit}`
                if (q.meta?.kind === 'ka-line') {
                  const lineMeta = q.meta
                  ans = lineMeta.fracs
                    .map((f) => `${f.n}/${f.d} (= ${Math.round((f.n / f.d) * lineMeta.commonDen)}/${lineMeta.commonDen})`)
                    .join(' ; ')
                }
                return (
                  <tr key={q.id}>
                    <td><b>{labels[qIdx] ?? `Nr. ${qIdx + 1}`}</b></td>
                    <td>{ans}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  )
}

export function KlassenarbeitSheet({ versions, withKey = false }: { versions: TestRecord[]; withKey?: boolean }) {
  return (
    <div className="ka-root">
      {versions.map((test, idx) => (
        <VersionPages
          key={test.id}
          test={test}
          versionLabel={versions.length > 1 ? String.fromCharCode(65 + idx) : undefined}
          pageBreakBefore={idx > 0}
        />
      ))}
      {withKey ? <AnswerKeyPage versions={versions} /> : null}
    </div>
  )
}
