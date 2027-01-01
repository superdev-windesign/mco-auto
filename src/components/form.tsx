import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import {
  Checkbox,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectItem,
  Slider,
  Textarea,
  ToggleButton,
} from '@agenticuix/react'

/*
Form controls for the whole site. Each one is the Agentic DS component with the plain
`value` / `onChange(e)` shape the pages already use, so no page draws its own control.
*/

type ChangeLike = { target: { value: string } }

interface Opt {
  value: string
  text: string
}

const textOf = (n: ReactNode): string =>
  Children.toArray(n)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement<{ children?: ReactNode }>(c) ? textOf(c.props.children) : ''))
    .join('')

function readOptions(children: ReactNode, group = ''): Opt[] {
  return Children.toArray(children).flatMap((c): Opt[] => {
    if (!isValidElement<{ value?: string; label?: string; children?: ReactNode }>(c)) return []
    if (c.type === Fragment) return readOptions(c.props.children, group)
    if (c.type === 'optgroup') return readOptions(c.props.children, c.props.label ?? '')
    const text = textOf(c.props.children)
    return [{ value: c.props.value ?? text, text: group ? `${group} ${text}` : text }]
  })
}

const EMPTY = '__empty'

/** Dropdown. Takes <option> and <optgroup> children. Long lists get a search box. */
export function SelectBox({
  label,
  value,
  onChange,
  children,
  disabled,
  className = '',
  size = 'md',
  id,
  'aria-label': ariaLabel,
}: {
  label?: ReactNode
  value: string
  onChange: (e: ChangeLike) => void
  children: ReactNode
  disabled?: boolean
  className?: string
  size?: 'sm' | 'md'
  id?: string
  'aria-label'?: string
}) {
  const all = readOptions(children)
  // "Select brand" style first options are the placeholder, not a choice.
  const hint = all.find((o) => o.value === '' && /^select\b/i.test(o.text))
  const opts = all.filter((o) => o !== hint)
  return (
    <Select
      id={id}
      label={label}
      aria-label={label ? undefined : ariaLabel}
      placeholder={hint?.text ?? 'Select'}
      size={size}
      isDisabled={disabled}
      isSearchable={opts.length > 12}
      selectedKey={opts.some((o) => o.value === value) ? value || EMPTY : null}
      onSelectionChange={(k) => k !== null && onChange({ target: { value: k === EMPTY ? '' : String(k) } })}
      className={`w-full min-w-0 ${className}`}
      triggerClassName="w-full"
    >
      {opts.map((o) => (
        <SelectItem key={o.value || EMPTY} id={o.value || EMPTY} textValue={o.text}>
          <span className="truncate" title={o.text}>{o.text}</span>
        </SelectItem>
      ))}
    </Select>
  )
}

/** One-line text field. */
export function TextBox({
  label,
  value,
  onChange,
  disabled,
  required,
  className = '',
  min,
  max,
  step,
  type = 'text',
  hint,
  ...rest
}: {
  label?: ReactNode
  value: string | number
  onChange: (e: ChangeLike) => void
  disabled?: boolean
  required?: boolean
  className?: string
  min?: number | string
  max?: number | string
  step?: number | string
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'date' | 'search'
  hint?: ReactNode
  placeholder?: string
  autoComplete?: string
  inputMode?: 'text' | 'tel' | 'numeric' | 'decimal' | 'email' | 'search'
  'aria-label'?: string
}) {
  // Native number and date limits go straight to the <input>.
  const limits = { min, max, step }
  return (
    <Input
      {...rest}
      {...(min !== undefined || max !== undefined || step !== undefined
        ? { ref: (el: HTMLInputElement | null) => void (el && Object.entries(limits).forEach(([k, v]) => v !== undefined && el.setAttribute(k, String(v)))) }
        : null)}
      label={label}
      hint={hint}
      type={type}
      value={String(value)}
      onChange={(v) => onChange({ target: { value: v } })}
      isDisabled={disabled}
      isRequired={required}
      className={`w-full min-w-0 ${className}`}
    />
  )
}

/** Several lines of text. */
export function TextArea({ label, value, onChange, rows = 4, placeholder, className = '' }: { label?: ReactNode; value: string; onChange: (e: ChangeLike) => void; rows?: number; placeholder?: string; className?: string }) {
  return <Textarea label={label} value={value} onChange={(v) => onChange({ target: { value: v } })} rows={rows} placeholder={placeholder} className={`w-full ${className}`} />
}

/** Tick box, with or without words beside it. */
export function Tick({ checked, onChange, children, className = '', 'aria-label': ariaLabel }: { checked: boolean; onChange: (on: boolean) => void; children?: ReactNode; className?: string; 'aria-label'?: string }) {
  return (
    <Checkbox isSelected={checked} onChange={onChange} aria-label={children ? undefined : ariaLabel} className={className}>
      {children}
    </Checkbox>
  )
}

/** Slider with its name on the left and the current value on the right. */
export function RangeBox({ label, value, onChange, min, max, step = 1, format }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; format: (v: number) => ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-fg-secondary">{label}</span>
        <span className="font-semibold tabular-nums text-fg">{format(value)}</span>
      </div>
      <Slider aria-label={label} thumbLabel={label} showTooltip={false} minValue={min} maxValue={max} step={step} value={value} onChange={onChange} />
    </div>
  )
}

/** A choice that stays on: filters, tenure, quick picks. */
export function Pill({ on, onClick, children, className = '' }: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <ToggleButton size="sm" isSelected={on} onChange={onClick} className={`pill ${className}`}>
      {children}
    </ToggleButton>
  )
}

/** One of a few. */
export function Segments<T extends string>({ value, onChange, options, label, fill = false }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string; fill?: boolean }) {
  return (
    <SegmentedControl aria-label={label} fill={fill} selectedKeys={[value || EMPTY]} onSelectionChange={(k) => { const v = [...k][0]; if (v !== undefined) onChange((v === EMPTY ? '' : String(v)) as T) }}>
      {options.map(([v, l]) => (
        <SegmentedControlItem key={v || EMPTY} id={v || EMPTY}>
          {l}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}
