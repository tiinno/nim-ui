import * as React from 'react';
import { FieldLabelContext } from '../lib/field-props';
import { cn } from '../lib/utils';

/**
 * FormField component for structured form inputs with label and error
 *
 * @example
 * // Basic form field
 * <FormField label="Username" name="username">
 *   <Input type="text" />
 * </FormField>
 *
 * @example
 * // Form field with error
 * <FormField
 *   label="Email"
 *   name="email"
 *   error="Invalid email address"
 * >
 *   <Input type="email" />
 * </FormField>
 *
 * @example
 * // Form field with helper text and required indicator
 * <FormField
 *   label="Password"
 *   name="password"
 *   required
 *   helperText="Must be at least 8 characters"
 * >
 *   <Input type="password" />
 * </FormField>
 */

export interface FormFieldProps
  extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  name: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, label, name, error, helperText, required, children, ...props }, ref) => {
    const firstChild = React.Children.toArray(children)[0];
    const fieldId = (React.isValidElement(firstChild)
      ? ((firstChild.props as Record<string, unknown>).id as string)
      : undefined) ?? name;
    // Generated rather than derived from `name`: two forms on one page often share field names.
    const messageId = React.useId();
    const labelId = React.useId();
    const labelContext = React.useMemo(() => ({ id: fieldId, labelId }), [fieldId, labelId]);

    return (
    <div
      ref={ref}
      className={cn('space-y-2', className)}
      {...props}
    >
      <label
        id={labelId}
        htmlFor={fieldId}
        className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
      >
        {label}
        {required && <span className="text-error-600 ml-1">*</span>}
      </label>
      <FieldLabelContext.Provider value={labelContext}>
        {React.Children.map(children, (child) => {
          if (!React.isValidElement<Record<string, unknown>>(child)) return child;
          return React.cloneElement(child, {
            id: child.props.id ?? name,
            'aria-describedby':
              [child.props['aria-describedby'], (error || helperText) && messageId]
                .filter(Boolean)
                .join(' ') || undefined,
            'aria-invalid': child.props['aria-invalid'] ?? (error ? true : undefined),
          });
        })}
      </FieldLabelContext.Provider>
      {helperText && !error && (
        <p id={messageId} className="text-sm text-neutral-600 dark:text-neutral-400">
          {helperText}
        </p>
      )}
      {error && (
        <p id={messageId} className="flex items-center gap-1.5 text-sm text-error-600 dark:text-error-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}
    </div>
    );
  });
FormField.displayName = 'FormField';

export { FormField };
