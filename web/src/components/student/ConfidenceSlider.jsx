import { cx } from '../ui/index.js'
import { confidenceWord } from './confidence.js'

// How sure the student is about the answer, 0 to 100. `value` is null until the student
// touches the slider, so the form can require a real choice.
export default function ConfidenceSlider({ value, onChange, error }) {
  const touched = value !== null
  const shown = touched ? value : 50

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="confidence" className="font-semibold">
          Yanıtından ne kadar eminsin?
        </label>
        <span className={cx('text-sm font-bold tabular-nums', touched ? 'text-brand-600' : 'text-ink-faint')}>
          {touched ? `${confidenceWord(value)} · %${value}` : 'Seçmedin'}
        </span>
      </div>
      <input
        id="confidence"
        type="range"
        min={0}
        max={100}
        step={5}
        value={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        onClick={(e) => onChange(Number(e.currentTarget.value))}
        aria-valuetext={touched ? `${confidenceWord(value)}, yüzde ${value}` : 'Seçilmedi'}
        aria-invalid={error ? true : undefined}
        className={cx(
          'mt-3 h-11 w-full cursor-pointer appearance-none bg-transparent',
          '[&::-webkit-slider-runnable-track]:h-2.5 [&::-webkit-slider-runnable-track]:rounded-full',
          '[&::-moz-range-track]:h-2.5 [&::-moz-range-track]:rounded-full',
          '[&::-webkit-slider-thumb]:-mt-[9px] [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-lift',
          '[&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white',
          touched
            ? '[&::-webkit-slider-thumb]:bg-brand-600 [&::-moz-range-thumb]:bg-brand-600'
            : '[&::-webkit-slider-thumb]:bg-first-400 [&::-moz-range-thumb]:bg-first-400',
        )}
        style={{
          '--fill': `${shown}%`,
          '--track': touched
            ? 'linear-gradient(90deg, var(--color-brand-500) var(--fill), var(--color-first-100) var(--fill))'
            : 'var(--color-first-100)',
        }}
      />
      <div className="flex justify-between text-xs text-ink-faint">
        <span>Hiç emin değilim</span>
        <span>Çok eminim</span>
      </div>
      {error && <p className="mt-1.5 text-sm font-medium text-danger-600">{error}</p>}
    </div>
  )
}
