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
import { Select, SelectTrigger, SelectValue } from './select';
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
