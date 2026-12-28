import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cva, type VariantProps } from 'class-variance-authority';
import { useFieldLabelId } from '../lib/field-props';
import { cn } from '../lib/utils';

/**
 * Slider component for selecting a value or range within a bounded interval.
 * Built on Radix UI Slider primitive.
 *
 * @example
 * ```tsx
 * <Slider defaultValue={[50]} min={0} max={100} step={1} />
 * ```
 *
 * @example
 * ```tsx
 * // Range slider
 * <Slider defaultValue={[20, 80]} min={0} max={100} step={5} />
 * ```
 *
 * @example
 * ```tsx
 * // Controlled slider
 * const [value, setValue] = useState([30]);
 * <Slider value={value} onValueChange={setValue} min={0} max={100} />
 * ```
 *
 * @example
 * ```tsx
 * // Thumbs are named "Price Minimum value" and "Price Maximum value"
 * <Slider defaultValue={[20, 80]} aria-label="Price" />
 * ```
 */

const sliderTrackVariants = cva(
  'relative grow overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700',
  {
    variants: {
      size: {
        sm: 'h-1',
        md: 'h-1.5',
        lg: 'h-2',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const sliderThumbVariants = cva(
  'block cursor-pointer rounded-full border-2 border-primary-600 bg-white shadow-sm transition-colors duration-(--duration-fast) dark:border-primary-400 dark:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'h-3 w-3',
        md: 'h-4 w-4',
        lg: 'h-5 w-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface SliderProps
  extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>,
    VariantProps<typeof sliderTrackVariants> {}

const Slider = React.forwardRef<
  React.ComponentRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({
  className,
  size,
  defaultValue,
  value,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}, ref) => {
  const currentValue = value ?? defaultValue ?? [0];
  const isRange = currentValue.length > 1;
  const fieldLabelId = useFieldLabelId(props.id);
  // The Slider's own name wins over the FormField label, as it does on a native input.
  const labelledBy = ariaLabelledBy || (ariaLabel ? undefined : fieldLabelId);
  const thumbId = React.useId();
  return (
    <SliderPrimitive.Root
      ref={ref}
      defaultValue={defaultValue}
      value={value}
      className={cn(
        'relative flex w-full touch-none select-none items-center',
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className={cn(sliderTrackVariants({ size }))}>
        <SliderPrimitive.Range className="absolute h-full bg-primary-600 dark:bg-primary-400" />
      </SliderPrimitive.Track>
      {currentValue.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          id={`${thumbId}-${i}`}
          className={cn(sliderThumbVariants({ size }))}
          aria-label={
            [!labelledBy && ariaLabel, isRange && (i === 0 ? 'Minimum value' : 'Maximum value')]
              .filter(Boolean)
              .join(' ') || 'Value'
          }
          // A range thumb also references itself, which appends its own aria-label to the label's.
          aria-labelledby={labelledBy && isRange ? `${labelledBy} ${thumbId}-${i}` : labelledBy}
          aria-describedby={props['aria-describedby']}
          aria-invalid={props['aria-invalid']}
        />
      ))}
    </SliderPrimitive.Root>
  );
});
Slider.displayName = 'Slider';

export { Slider, sliderTrackVariants, sliderThumbVariants };
