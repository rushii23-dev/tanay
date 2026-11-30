import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Page, PageBanner } from '../components/Page';
import { Info, TrendingUp, TrendingDown, Minus, ShieldCheck, Search, RotateCcw } from 'lucide-react';
import { REGIONS, regionById, climatology, MONTHS, fmt } from '../lib/data';
import { DISEASES, diseaseById, scoreDisease, explainRiskChange } from '../lib/risk';
import { RiskBadge } from '../components/ui';

function climCond(state, month) {
  const c = climatology(state)[month];
  return { temperature: c.tMean, humidity: c.humidity, rainfall: c.rainfall };
}

function initialFromQuery(q) {
  const state = regionById[q.get('state')] ? q.get('state') : 'west-bengal';
  const rawM = q.get('month');
  const m = rawM === null ? NaN : Number(rawM);
  const month = Number.isInteger(m) && m >= 0 && m < 12 ? m : 7;
  return { state, month, cond: climCond(state, month) };
}

const sameCond = (a, b) => (
  Math.abs(a.temperature - b.temperature) < 0.05
  && Math.abs(a.humidity - b.humidity) < 0.5
  && Math.abs(a.rainfall - b.rainfall) < 0.5
);

const SCENARIOS = [
  {
    id: 'rice-blast',
    label: 'Rice blast: humidity ↑',
    title: 'Humidity rises 70% → 88% (40 → 76)',
    prev: { temperature: 26, humidity: 70, rainfall: 125 },
    next: { temperature: 26, humidity: 88, rainfall: 125 },
  },
  {
    id: 'late-blight',
    label: 'Late blight: rainfall ↓',
    title: 'Rainfall drops 150 → 30 mm (76 → 36)',
    prev: { temperature: 20, humidity: 85, rainfall: 150 },
    next: { temperature: 20, humidity: 85, rainfall: 30 },
  },
  {
    id: 'yellow-rust',
    label: 'Wheat rust: temp ↓',
    title: 'Temperature cools 18 °C → 13 °C (26 → 64)',
    prev: { temperature: 18, humidity: 75, rainfall: 40 },
    next: { temperature: 13, humidity: 75, rainfall: 40 },
  },
];

export default function Risk() {
  const [q] = useSearchParams();
  const [init] = useState(() => initialFromQuery(q));
  const [state, setState] = useState(init.state);
  const [month, setMonth] = useState(init.month);
  const [baselineCond, setBaselineCond] = useState(init.cond);
  const [baselineSource, setBaselineSource] = useState('climatology');
  const [cond, setCond] = useState(init.cond);
  const [selected, setSelected] = useState(diseaseById[q.get('disease')] ? q.get('disease') : 'rice-blast');

  const results = useMemo(() => DISEASES.map((d) => ({
    d,
    ...scoreDisease(d, cond),
    prevScore: scoreDisease(d, baselineCond).score,
  })), [cond, baselineCond]);

  const selDisease = diseaseById[selected] || DISEASES[0];
  const analysis = useMemo(
    () => explainRiskChange(selDisease, baselineCond, cond),
    [selDisease, baselineCond, cond],
  );

  const hasChanges = !sameCond(cond, baselineCond);
  const stateClim = useMemo(() => climCond(state, month), [state, month]);
  const atStateAverage = sameCond(cond, stateClim) && sameCond(baselineCond, stateClim);

  const loadFrom = (s, m) => {
    const nextClim = climCond(s, m);
    setBaselineCond(nextClim);
    setCond(nextClim);
    setBaselineSource('climatology');
  };

  const lockAsBaseline = () => {
    setBaselineCond({ ...cond });
    setBaselineSource('custom');
  };

  const applyScenario = (sc) => {
    setSelected(sc.id);
    setBaselineCond(sc.prev);
    setCond(sc.next);
    setBaselineSource(sc.title);
  };

  const set = (k) => (e) => setCond((c) => ({ ...c, [k]: Number(e.target.value) }));

  const baselineDesc = baselineSource === 'climatology'
    ? `Baseline: 10-year average for ${regionById[state].name} in ${MONTHS[month]}`
    : baselineSource === 'custom'
      ? 'Baseline: your locked starting conditions'
      : `Scenario: ${baselineSource}`;

  return (
    <Page>
      <PageBanner photo="leafYellow" crumb="Disease risk" title="Is the weather working for the disease?">
        Simulate shifts in temperature, humidity and rainfall—or start from a state’s real monthly averages—to see how disease risk changes,
        which factor drove the shift, and what precautions to take.
      </PageBanner>
      <div className="page-body">
        <div className="wrap">
          <header className="page-head">
            <h1>Disease risk</h1>
            <p>
              Adjust temperature, humidity or rainfall to simulate changing weather. Scores run from 0 (unfavourable) to 100 (ideal for the
              disease) and compare the updated risk against your starting conditions, along with tailored precautions and symptoms to watch for.
            </p>
          </header>

          <div className="risk-layout">
            <section className="panel controls" aria-labelledby="cond-h">
              <div>
                <h3 id="cond-h">Conditions</h3>
                <p className="sub">{baselineDesc}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 10 }}>
                <label className="field">
                  <span>State</span>
                  <select className="select" value={state} onChange={(e) => { setState(e.target.value); loadFrom(e.target.value, month); }}>
                    {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Month</span>
                  <select className="select" value={month} onChange={(e) => { setMonth(Number(e.target.value)); loadFrom(state, Number(e.target.value)); }}>
                    {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                  </select>
                </label>
              </div>

              {(hasChanges || !atStateAverage) && (
                <div className="sim-actions">
                  {hasChanges && (
                    <button type="button" className="linkish" style={{ fontSize: '0.88rem' }} onClick={lockAsBaseline}>
                      Set current as baseline
                    </button>
                  )}
                  {!atStateAverage && (
                    <button
                      type="button"
                      className="linkish"
                      style={{ fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      onClick={() => loadFrom(state, month)}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      Reset to {regionById[state].name}, {MONTHS[month]}
                    </button>
                  )}
                </div>
              )}

              <Slider
                id="t"
                label="Average temperature"
                unit="°C"
                min={0}
                max={45}
                step={0.5}
                value={cond.temperature}
                baseline={baselineCond.temperature}
                onChange={set('temperature')}
              />
              <Slider
                id="h"
                label="Relative humidity"
                unit="%"
                min={10}
                max={100}
                step={1}
                value={cond.humidity}
                baseline={baselineCond.humidity}
                onChange={set('humidity')}
              />
              <Slider
                id="r"
                label="Rainfall in the month"
                unit="mm"
                min={0}
                max={600}
                step={5}
                value={cond.rainfall}
                baseline={baselineCond.rainfall}
                onChange={set('rainfall')}
              />

              <div className="sim-presets">
                <span className="sim-presets-label">Try a weather shift</span>
                <div className="sim-preset-row">
                  {SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className="btn btn-quiet"
                      style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                      title={sc.title}
                      onClick={() => applyScenario(sc)}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <div>
              <section data-reveal className="panel" aria-labelledby="res-h">
                <h3 id="res-h" style={{ marginBottom: 12 }}>Scores for these conditions</h3>
                <div className="disease-list">
                  {results.map((r) => {
                    const diff = r.score - r.prevScore;
                    return (
                      <button key={r.d.id} className="disease-btn" aria-pressed={selected === r.d.id} onClick={() => setSelected(r.d.id)}>
                        <span className="nm">{r.d.name}</span>
                        <span className="cr">{r.d.crop}</span>
                        <span className="sc">
                          {hasChanges && diff !== 0 && (
                            <span className="sc-prev">
                              {r.prevScore} →
                            </span>
                          )}
                          {r.score}
                          {hasChanges && diff !== 0 && (
                            <span className={`sc-prev ${diff > 0 ? 'delta-up' : 'delta-down'}`}>
                              ({diff > 0 ? `+${diff}` : `−${Math.abs(diff)}`})
                            </span>
                          )}
                          <RiskBadge level={r.level} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
              <Detail d={selDisease} cond={cond} baselineCond={baselineCond} analysis={analysis} hasChanges={hasChanges} />
            </div>
          </div>

          <div className="callout" style={{ marginTop: 28 }}>
            <Info aria-hidden="true" />
            <span>
              <strong>This is a preliminary, rule-based index, not a forecast.</strong> It compares average weather with conditions that plant-pathology
              references describe as favourable for each disease. It has not been trained or validated on field outbreak data, and it ignores
              crop variety, growth stage, leaf wetness hours and whether the pathogen is present. Use it to explore patterns, and follow your
              local agricultural university or Krishi Vigyan Kendra for advice on spraying.
            </span>
          </div>
        </div>
      </div>
    </Page>
  );
}

function Slider({ id, label, unit, value, baseline, onChange, min, max, step }) {
  const digits = step < 1 ? 1 : 0;
  const diff = Math.round((value - baseline) * 10) / 10;
  const moved = Math.abs(diff) >= (step < 1 ? 0.05 : 0.5);
  return (
    <div className="slider">
      <div className="slider-top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          {fmt(value, digits)}<small>{unit}</small>
          {moved && (
            <small style={{ marginLeft: 8, color: diff > 0 ? 'var(--indigo)' : 'var(--soil)' }}>
              ({diff > 0 ? `+${fmt(diff, digits)}` : `−${fmt(Math.abs(diff), digits)}`})
            </small>
          )}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={onChange} />
      <div className="hint">
        <span>{min} {unit}</span>
        {moved && <span>Baseline: {fmt(baseline, digits)} {unit}</span>}
        <span>{max} {unit}</span>
      </div>
    </div>
  );
}

function Detail({ d, cond, baselineCond, analysis, hasChanges }) {
  const [w1, w2] = d.weights;
  const f = (x) => x.toFixed(2);
  const { prev, next, delta, direction, factors, headline, reasons, precautions } = analysis;
  const rainText = d.rain.type === 'suppress'
    ? `less rain is better; heavy rain over ${d.rain.to} mm cuts the score by 70 %`
    : `rises from ${d.rain.from} to ${d.rain.to} mm in the month`;

  const DeltaIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  const deltaClass = delta > 0 ? 'delta-up' : delta < 0 ? 'delta-down' : 'delta-flat';
  const calloutClass = delta > 0 ? 'lv-up' : delta < 0 ? 'lv-down' : '';

  return (
    <section data-reveal className="panel" aria-labelledby="det-h" style={{ marginTop: 20 }}>
      <div className="chart-head">
        <div>
          <h3 id="det-h">{d.name}</h3>
          <p className="sub">{d.crop}. Caused by <em>{d.pathogen}</em></p>
        </div>
      </div>

      <div className="score-compare">
        <div className="score-big">
          <div className="score-num">{next.score}<small> / 100</small></div>
          <div style={{ paddingBottom: 10 }}><RiskBadge level={next.level} /></div>
        </div>

        {hasChanges && (
          <div className="risk-delta-strip" aria-live="polite">
            <div className="risk-stat">
              <span>Previous risk</span>
              <strong>{prev.score} <small>/ 100 ({prev.level.label})</small></strong>
            </div>
            <div className="risk-stat">
              <span>Updated risk</span>
              <strong>{next.score} <small>/ 100 ({next.level.label})</small></strong>
            </div>
            <div className="risk-stat">
              <span>Change</span>
              <strong className={deltaClass}>
                <DeltaIcon size={18} aria-hidden="true" />
                {delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : '0'} <small>pts ({direction})</small>
              </strong>
            </div>
          </div>
        )}
      </div>

      <div className={`callout ${calloutClass}`} style={{ marginTop: 20 }} aria-live="polite">
        <DeltaIcon aria-hidden="true" />
        <div>
          <strong>{headline}</strong>
          <div style={{ marginTop: 4, color: 'var(--ink-2)', display: 'grid', gap: 4 }}>
            {reasons.map((r) => <p key={r}>{r}</p>)}
          </div>
        </div>
      </div>

      <div className="factors" style={{ marginTop: 24 }}>
        <Factor
          label="Temperature fit"
          v={next.T}
          factor={factors[0]}
          detail={`${fmt(cond.temperature, 1)} °C`}
          prevDetail={`${fmt(baselineCond.temperature, 1)} °C`}
          showDiff={hasChanges}
        />
        <Factor
          label="Humidity fit"
          v={next.H}
          factor={factors[1]}
          detail={`${fmt(cond.humidity)} %`}
          prevDetail={`${fmt(baselineCond.humidity)} %`}
          showDiff={hasChanges}
        />
        <Factor
          label="Rainfall fit"
          v={next.R}
          factor={factors[2]}
          detail={`${fmt(cond.rainfall)} mm`}
          prevDetail={`${fmt(baselineCond.rainfall)} mm`}
          showDiff={hasChanges}
        />
      </div>

      <p style={{ marginTop: 20, fontSize: '0.92rem', color: 'var(--ink-2)' }}>
        Score = 100 × temperature × ({w1} × humidity + {w2} × rainfall) = 100 × {f(next.T)} × ({w1} × {f(next.H)} + {w2} × {f(next.R)}) = <strong style={{ color: 'var(--ink)' }}>{next.score}</strong>
      </p>

      <div className="risk-block">
        <div className="risk-block-head">
          <h4><ShieldCheck aria-hidden="true" />Precautions for {next.level.label.toLowerCase()} risk</h4>
          <RiskBadge level={next.level} />
        </div>
        <p style={{ color: 'var(--ink-2)', fontSize: '0.94rem' }}>{precautions.summary}</p>
        <ul className="risk-bullets">
          {precautions.actions.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </div>

      <div className="risk-block">
        <div className="risk-block-head">
          <h4><Search aria-hidden="true" />Symptoms to look for</h4>
        </div>
        <ul className="risk-bullets" style={{ marginTop: 4 }}>
          {d.symptoms.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </div>

      <dl className="kv" style={{ marginTop: 22, borderTop: '1px solid var(--line)', paddingTop: 18 }}>
        <dt>Favoured by</dt><dd>{d.favoured}</dd>
        <dt>Temperature</dt><dd>Possible from {d.temp[0]} to {d.temp[3]} °C, ideal {d.temp[1]}–{d.temp[2]} °C</dd>
        <dt>Humidity</dt><dd>Fit rises from {d.hum[0]} % to full at {d.hum[1]} % and above</dd>
        <dt>Rainfall</dt><dd>Fit {rainText}</dd>
        <dt>Signs summary</dt><dd>{d.signs}</dd>
      </dl>
    </section>
  );
}

function Factor({ label, v, factor, detail, prevDetail, showDiff }) {
  const contrib = Math.round(factor.contribution);
  return (
    <div className="factor">
      <span>
        {label}
        <small style={{ display: 'block', color: 'var(--ink-3)', fontSize: '0.8rem' }}>
          {showDiff && factor.changed ? `${prevDetail} → ${detail}` : detail}
          {showDiff && factor.changed && contrib !== 0 && (
            <span className={contrib > 0 ? 'delta-up' : 'delta-down'} style={{ marginLeft: 6, fontWeight: 600 }}>
              ({contrib > 0 ? `+${contrib}` : `−${Math.abs(contrib)}`} pts)
            </span>
          )}
        </small>
      </span>
      <div className="track" role="img" aria-label={`${label} ${Math.round(v * 100)} percent`}><div style={{ width: `${v * 100}%` }} /></div>
      <b>{f2(v)}</b>
    </div>
  );
}
const f2 = (x) => x.toFixed(2);
