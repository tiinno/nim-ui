import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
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

const controls: [string, React.ReactElement][] = [
  ['DatePicker', <DatePicker />],
  ['DateRangePicker', <DateRangePicker />],
  ['TimePicker', <TimePicker />],
  ['DateTimePicker', <DateTimePicker />],
  ['DateTimeRangePicker', <DateTimeRangePicker />],
  ['DateFilter', <DateFilter />],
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
