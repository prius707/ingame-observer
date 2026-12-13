import { pitchLabel } from '../sliderPos'
import { cssVars } from '../nav'

const pad = (n: number) => String(n).padStart(2, '0')

/** The hard-sell slider, styled as a console fader with a lit tick meter. */
export function Fader({
  pos,
  max,
  onChange,
}: {
  pos: number
  max: number
  onChange: (next: number) => void
}) {
  const pct = max > 0 ? (pos / max) * 100 : 0
  const label = pitchLabel(pos, max)
  const amberFrom = Math.round(max * 0.55)
  return (
    <div className="fader">
      <div className="fader__head" aria-hidden="true">
        <span>Less hard sell</span>
        <span className="fader__readout">
          <b>{pad(pos + 1)}</b>/{pad(max + 1)} &middot; {label}
        </span>
        <span>More hard sell</span>
      </div>
      <div className="fader__rail">
        <div className="fader__ticks" aria-hidden="true">
          {Array.from({ length: max + 1 }, (_, i) => (
            <i
              key={i}
              className={i <= pos ? 'is-lit' : undefined}
              data-zone={i >= max - 1 ? 'red' : i >= amberFrom ? 'amber' : 'green'}
            />
          ))}
        </div>
        <label className="sr-only" htmlFor="slider">
          Hard sell intensity
        </label>
        <input
          id="slider"
          className="fader__input"
          type="range"
          min={0}
          max={max}
          step={1}
          value={pos}
          aria-valuetext={label}
          style={cssVars({ '--p': `${pct}%` })}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
    </div>
  )
}
