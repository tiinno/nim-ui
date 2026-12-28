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

/**
 * Describes a picker's trigger button with the value it shows, ahead of any other description.
 * An associated label replaces the button's content as its name, which would leave the value
 * unannounced. Without a label the content is the name, so describing it too would repeat it.
 */
export function useValueDescription(describedBy: string | undefined) {
  const id = React.useId();
  const ref = React.useRef<HTMLSpanElement>(null);
  const [labelled, setLabelled] = React.useState(false);

  // Every render: only the DOM knows about a `<label htmlFor>`, and it can come and go.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a boolean, so an unchanged value ends it.
  React.useEffect(() => {
    setLabelled(Boolean(ref.current?.closest('button')?.labels.length));
  });

  return {
    /** For the element inside the trigger that renders the value or placeholder. */
    valueProps: { id, ref },
    describedBy: labelled ? [id, describedBy].filter(Boolean).join(' ') : describedBy,
  };
}
