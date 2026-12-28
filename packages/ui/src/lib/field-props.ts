import * as React from 'react';

/** What FormField passes to its child control. */
export type FieldProps = Pick<
  React.HTMLAttributes<HTMLElement>,
  'id' | 'aria-describedby' | 'aria-invalid'
>;

/** Carries FieldProps from a root that renders no DOM element (Select, Combobox) to its trigger. */
export const FieldPropsContext = React.createContext<FieldProps>({});

/** FormField's `<label>`, and the id FormField expects its control to carry. */
export const FieldLabelContext = React.createContext<{ id?: string; labelId?: string }>({});

/**
 * Id of the FormField label when `id` is the one FormField handed out, so that a control nested
 * deeper in the field keeps its own name. For controls whose id is not on a labelable element,
 * where the label's `htmlFor` cannot name them.
 */
export function useFieldLabelId(id: string | undefined): string | undefined {
  const field = React.useContext(FieldLabelContext);
  return id !== undefined && id === field.id ? field.labelId : undefined;
}

/** The trigger's own id and aria-invalid win; both descriptions are kept, its own first. */
export function useFieldProps(own: FieldProps): FieldProps {
  const field = React.useContext(FieldPropsContext);
  return {
    id: own.id ?? field.id,
    'aria-describedby':
      [own['aria-describedby'], field['aria-describedby']].filter(Boolean).join(' ') || undefined,
    'aria-invalid': own['aria-invalid'] ?? field['aria-invalid'],
  };
}
