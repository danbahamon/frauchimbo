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
  const byKind = <K extends NonNullable<Question['meta']>['kind']>(kind: K) =>
    qs.filter((q): q is Question & { meta: Extract<NonNullable<Question['meta']>, { kind: K }> } => q.meta?.kind === kind)

  const q0 = byKind('ka-int-expr')[0]
  const expands = byKind('ka-expand')
  const reduces = byKind('ka-reduce')
  const compares = byKind('ka-compare')
  const orders = byKind('ka-order')
  const lines = byKind('ka-line')
  const measures = byKind('ka-measure')
  const fracOps = byKind('ka-frac-op')
  const odds = byKind('ka-odds')

  const m0 = q0?.meta ?? null
  const m1 = expands[0]?.meta ?? null
  const m2 = expands[1]?.meta ?? null
  const m3 = reduces[0]?.meta ?? null
  const m4 = reduces[1]?.meta ?? null
  const m5 = compares[0]?.meta ?? null
  const m6 = compares[1]?.meta ?? null
  const m7 = orders[0]?.meta ?? null
  const m8 = lines[0]?.meta ?? null
  const m9 = measures[0]?.meta ?? null
  const m10 = measures[1]?.meta ?? null
  const m11 = measures[2]?.meta ?? null
  const m12 = fracOps[0]?.meta ?? null
  const m13 = fracOps[1]?.meta ?? null
  const m14 = fracOps[2]?.meta ?? null
  const m15 = odds[0]?.meta ?? null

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
          {m15?.introDe ?? 'Auf dem Weihnachtsbazar der Schule verkaufen zwei sechste Klassen Lose. Auf ihren Schildern steht:'}
        </p>
        {m15 ? (
          <>
            <div className="ka-signs">
              <div className="ka-sign">
                <div><b>{m15.signALine1 ?? `Supergewinn bei ${m15.classA}:`}</b></div>
                <div><b>{m15.signALine2 ?? `${m15.winsA} Gewinne`}</b></div>
                <div>{m15.signALine3 ?? `bei ${m15.totalA} Losen!!!`}</div>
              </div>
              <div className="ka-sign">
                <div><b>{m15.signBLine1 ?? `Riesenchance bei ${m15.classB}:`}</b></div>
                <div><b>{m15.signBLine2 ?? `${m15.winsB} Gewinne`}</b></div>
                <div>{m15.signBLine3 ?? `bei ${m15.totalB} Losen!!!`}</div>
              </div>
            </div>
            <p className="ka-p">
              {m15.questionDe ??
                `${m15.speaker} sagt ihrer Freundin: „Du musst bei der Klasse ${m15.favoredClass} kaufen, da hat man die besten Gewinnchancen, weil die mehr Gewinne in der Lostrommel haben.“ Was meinst du dazu? Bei welcher Klasse hat man die besten Gewinnchancen?`}
            </p>
          </>
        ) : null}
        <Kariert rows={16} />

        <p className="ka-p ka-mt-lg"><b>Hilfe zum Wortschatz</b></p>
        <table className="ka-vocab">
          <tbody>
            {(
              m15?.vocab ?? [
                ['das Los, die Lose', 'el boleto de rifa'],
                ['das Schild, die Schilder', 'el letrero'],
                ['der Gewinn, die Gewinne', 'la ganancia'],
                ['die Gewinnchance', 'la probabilidad de ganar'],
                ['die Trommel', 'la tómbola'],
              ]
            ).map(([deWord, esWord], i) => (
              <tr key={i}><td>{deWord}: {esWord}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function AnswerKeyPage({ versions }: { versions: TestRecord[] }) {
  const rowLabels = (qs: Question[]) => {
    const labels: string[] = []
    let exp = 0, red = 0, cmp = 0, line = 0, meas = 0, op = 0
    for (const q of qs) {
      const k = q.meta?.kind
      if (k === 'ka-int-expr') labels.push('Aufgabe 1 (2 P.)')
      else if (k === 'ka-expand') labels.push(`Aufgabe 2${['a', 'b'][exp++] ?? ''} (1 P.)`)
      else if (k === 'ka-reduce') labels.push(`Aufgabe 2${['c', 'd'][red++] ?? ''} (1 P.)`)
      else if (k === 'ka-compare') labels.push(`Aufgabe 3${['a', 'b'][cmp++] ?? ''} (1 P.)`)
      else if (k === 'ka-order') labels.push('Aufgabe 3c (2 P.)')
      else if (k === 'ka-line') {
        line += 1
        labels.push(`Aufgabe 3d (${line}/3 · 1 P.)`)
      } else if (k === 'ka-measure') labels.push(`Aufgabe 4${['a', 'b', 'c'][meas++] ?? ''} (1 P.)`)
      else if (k === 'ka-frac-op') {
        op += 1
        labels.push(op <= 2 ? `Aufgabe 5${op === 1 ? 'a' : 'b'} (1 P.)` : 'Aufgabe 6a (1 P.)')
      } else if (k === 'ka-odds') labels.push('Aufgabe 7 (3 P.)')
      else labels.push(`Nr. ${labels.length + 1}`)
    }
    return labels
  }
  return (
    <section className="ka-page ka-break ka-key-page">
      <div className="ka-sec-head">
        <b>Lösungsblatt — Klassenarbeit Nr. 2 (Mathematik 6. Klasse)</b>
        <b>22 Punkte</b>
      </div>
      {versions.map((test, vIdx) => {
        const labels = rowLabels(test.questions)
        return (
          <div key={test.id} className="ka-key-block">
            {versions.length > 1 ? <p className="ka-p"><b>Version {String.fromCharCode(65 + vIdx)}</b></p> : null}
            <table className="ka-key-tbl">
              <tbody>
                {test.questions.map((q, qIdx) => {
                  let ans = answerText(q, q.answer, 'de', '')
                  if (q.meta?.kind === 'ka-measure') ans = `${ans} ${q.meta.targetUnit}`
                  if (q.meta?.kind === 'ka-line') {
                    const lm = q.meta
                    ans = `${lm.target.n}/${lm.target.d} (= ${Math.round((lm.target.n / lm.target.d) * lm.commonDen)}/${lm.commonDen})`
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
        )
      })}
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
