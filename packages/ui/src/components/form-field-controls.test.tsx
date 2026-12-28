import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, ComboboxTrigger } from './combobox';
import { DateFilter } from './date-filter';
import { DatePicker, DateRangePicker } from './date-picker';
import { DateTimePicker, DateTimeRangePicker } from './date-time-picker';
import { FileUpload } from './file-upload';
import { FormField } from './form-field';
import { MultiSelect } from './multi-select';
import { QuantitySelector } from './quantity-selector';
import { Select, SelectTrigger, SelectValue } from './select';
import { Slider } from './slider';
import { TagsInput } from './tags-input';
import { TimePicker } from './time-picker';

const date = new Date(2026, 11, 28, 9, 30);
const range = { from: date, to: new Date(2026, 11, 30, 17, 0) };

/** Pickers whose trigger is a button: name, empty, filled, placeholder text, value text. */
const pickers: [string, React.ReactElement, React.ReactElement, string, string][] = [
  ['DatePicker', <DatePicker />, <DatePicker value={date} />, 'Pick a date', 'December 28, 2026'],
  [
    'DateRangePicker',
    <DateRangePicker />,
    <DateRangePicker value={range} />,
    'Pick a date range',
    'Dec 28, 2026 - Dec 30, 2026',
  ],
  ['TimePicker', <TimePicker />, <TimePicker value="17:00" />, 'Pick a time', '17:00'],
  [
    'DateTimePicker',
    <DateTimePicker />,
    <DateTimePicker value={date} />,
    'Pick date and time',
    'December 28, 2026 09:30',
  ],
  [
    'DateTimeRangePicker',
    <DateTimeRangePicker />,
    <DateTimeRangePicker value={range} dateFormat="PPP" />,
    'Pick date and time range',
    'December 28, 2026 09:30 - December 30, 2026 17:00',
  ],
  [
    'DateFilter',
    <DateFilter />,
    <DateFilter value={range} />,
    'Filter by date',
    'Dec 28, 2026 - Dec 30, 2026',
  ],
];

const controls: [string, React.ReactElement][] = [
  ['MultiSelect', <MultiSelect options={[]} />],
  ['TagsInput', <TagsInput />],
  ['FileUpload', <FileUpload />],
  ['Slider', <Slider defaultValue={[50]} />],
  ['QuantitySelector', <QuantitySelector value={1} />],
  [
    'Select',
    <Select>
      <SelectTrigger>
        <SelectValue placeholder="Pick one" />
      </SelectTrigger>
    </Select>,
  ],
  [
    'Combobox',
    <Combobox>
      <ComboboxTrigger>Pick one</ComboboxTrigger>
    </Combobox>,
  ],
];

describe.each(controls)('%s inside FormField', (_, control) => {
  it('is labelled, invalid and described by the error on its focusable element', () => {
    render(
      <FormField label="Field" name="field" error="This field is required">
        {control}
      </FormField>
    );

    const element = screen.getByLabelText('Field');
    element.focus();
    expect(element).toHaveFocus();
    // getByLabelText also matches a label that an aria-label on the control overrides.
    // A prefix, because FileUpload adds its own dropzone label after the field's.
    expect(element).toHaveAccessibleName(/^Field/);
    expect(element).toHaveAttribute('aria-invalid', 'true');
    expect(element).toHaveAccessibleDescription('This field is required');
  });

  it('gets neither attribute without a message', () => {
    render(
      <FormField label="Field" name="field">
        {control}
      </FormField>
    );

    const element = screen.getByLabelText('Field');
    expect(element).not.toHaveAttribute('aria-invalid');
    expect(element).not.toHaveAttribute('aria-describedby');
  });
});

describe.each([
  [
    'SelectTrigger',
    (props: React.ComponentProps<'button'>) => (
      <Select>
        <SelectTrigger {...(props as object)} />
      </Select>
    ),
  ],
  [
    'ComboboxTrigger',
    (props: React.ComponentProps<'button'>) => (
      <Combobox>
        <ComboboxTrigger {...(props as object)} />
      </Combobox>
    ),
  ],
])('%s with its own attributes inside FormField', (_, renderControl) => {
  it('keeps its id and aria-invalid, and adds the error after its own description', () => {
    render(
      <>
        <p id="own-note">Only active queues</p>
        <FormField label="Queue" name="queue" error="Pick a queue">
          {renderControl({ id: 'own-id', 'aria-invalid': false, 'aria-describedby': 'own-note' })}
        </FormField>
      </>
    );

    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('id', 'own-id');
    expect(trigger).toHaveAttribute('aria-invalid', 'false');
    expect(trigger).toHaveAccessibleDescription('Only active queues Pick a queue');
  });
});

describe.each(pickers)('%s value', (_, empty, filled, placeholder, valueText) => {
  it.each([
    ['placeholder', empty, placeholder],
    ['value', filled, valueText],
  ])('describes a trigger labelled by a FormField with its %s, then the error', (_, control, text) => {
    render(
      <FormField label="Field" name="field" error="This field is required">
        {control}
      </FormField>
    );

    const trigger = screen.getByRole('button');
    trigger.focus();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleName('Field');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAccessibleDescription(`${text} This field is required`);
  });

  it('describes a trigger labelled by a plain label with its value', () => {
    render(
      <>
        <label htmlFor="own">Field</label>
        {React.cloneElement(filled as React.ReactElement<{ id?: string }>, { id: 'own' })}
      </>
    );

    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAccessibleName('Field');
    expect(trigger).toHaveAccessibleDescription(valueText);
    expect(trigger).not.toHaveAttribute('aria-invalid');
  });

  it('leaves the value in the name only when there is no label', () => {
    render(filled);

    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAccessibleName(new RegExp(`${valueText}$`));
    expect(trigger).not.toHaveAttribute('aria-describedby');
  });
});

describe('Picker value updates', () => {
  it('describes the trigger with the newly picked value', async () => {
    render(
      <FormField label="Cutoff" name="cutoff">
        <TimePicker />
      </FormField>
    );

    const trigger = screen.getByRole('button', { name: 'Cutoff' });
    await userEvent.click(trigger);
    await userEvent.click(screen.getByText('09:00'));
    expect(trigger).toHaveAccessibleDescription('09:00');
  });

  it('follows a label that is added or removed later', () => {
    const view = (labelled: boolean) => (
      <>
        {labelled && <label htmlFor="own">Cutoff</label>}
        <TimePicker id="own" value="17:00" />
      </>
    );
    const { rerender } = render(view(false));
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAccessibleDescription('');

    rerender(view(true));
    expect(trigger).toHaveAccessibleDescription('17:00');

    rerender(view(false));
    expect(trigger).toHaveAccessibleDescription('');
  });
});

describe('Slider and QuantitySelector labelling', () => {
  it('names each thumb of a range slider after the field and its own end', () => {
    render(
      <FormField label="Price" name="price" error="Too wide">
        <Slider defaultValue={[20, 80]} />
      </FormField>
    );

    const [min, max] = screen.getAllByRole('slider');
    expect(min).toHaveAccessibleName('Price Minimum value');
    expect(max).toHaveAccessibleName('Price Maximum value');
    for (const thumb of [min, max]) {
      expect(thumb).toHaveAttribute('aria-invalid', 'true');
      expect(thumb).toHaveAccessibleDescription('Too wide');
    }
  });

  it.each([
    ['Slider', 'slider', <Slider id="own-id" data-testid="root" defaultValue={[50]} />],
    ['QuantitySelector', 'spinbutton', <QuantitySelector id="own-id" data-testid="root" value={1} />],
  ])('%s keeps a custom id and the ARIA attributes on its wrapper', (_, role, control) => {
    render(
      <FormField label="Field" name="field" error="Wrong">
        {control}
      </FormField>
    );

    const root = screen.getByTestId('root');
    expect(root).toHaveAttribute('id', 'own-id');
    expect(root).toHaveAttribute('aria-invalid', 'true');
    expect(root).toHaveAccessibleDescription('Wrong');
    expect(screen.getByRole(role)).toHaveAccessibleName('Field');
  });

  it.each([
    ['aria-label', <Slider aria-label="Budget" defaultValue={[20, 80]} />],
    ['aria-labelledby', <Slider aria-labelledby="budget-label" defaultValue={[20, 80]} />],
  ])("a Slider's own %s wins over the field label", (_, slider) => {
    render(
      <>
        <span id="budget-label">Budget</span>
        <FormField label="Price" name="price" error="Too wide">
          {slider}
        </FormField>
      </>
    );

    const [min, max] = screen.getAllByRole('slider');
    expect(min).toHaveAccessibleName('Budget Minimum value');
    expect(max).toHaveAccessibleName('Budget Maximum value');
    expect(min).toHaveAccessibleDescription('Too wide');
  });

  it('leaves controls that are not the direct child with their own names', () => {
    render(
      <FormField label="Field" name="field">
        <div>
          <Slider defaultValue={[50]} />
          <QuantitySelector value={1} />
        </div>
      </FormField>
    );

    expect(screen.getByRole('slider')).toHaveAccessibleName('Value');
    expect(screen.getByRole('spinbutton')).toHaveAccessibleName('Quantity');
  });
});
