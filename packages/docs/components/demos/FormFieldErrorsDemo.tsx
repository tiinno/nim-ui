'use client';

import { useState } from 'react';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  DatePicker,
  FormField,
  MultiSelect,
  QuantitySelector,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  TimePicker,
} from '@/components/nim';

export function FormFieldErrorsDemo() {
  const [seats, setSeats] = useState(5);

  return (
    <div className="grid w-80 gap-4">
      <FormField label="Queue" name="error-queue" error="Choose a queue.">
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Select a queue" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="review">In review</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
      <FormField label="Owner" name="error-owner" error="Assign an owner.">
        <Combobox>
          <ComboboxTrigger>Select an owner</ComboboxTrigger>
          <ComboboxContent>
            <ComboboxInput placeholder="Search owners" />
            <ComboboxList>
              <ComboboxEmpty>No owners found.</ComboboxEmpty>
              <ComboboxItem value="operations">Operations</ComboboxItem>
              <ComboboxItem value="billing">Billing</ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FormField>
      <FormField label="Teams" name="error-teams" error="Pick one team.">
        <MultiSelect
          options={[
            { label: 'Support', value: 'support' },
            { label: 'Billing', value: 'billing' },
          ]}
          defaultValue={['support', 'billing']}
        />
      </FormField>
      <FormField label="Due date" name="error-due-date" error="Pick a due date.">
        <DatePicker />
      </FormField>
      <FormField label="Cutoff time" name="error-cutoff" error="Choose a time before 16:00.">
        <TimePicker defaultValue="17:00" />
      </FormField>
      <FormField label="Price" name="error-price" error="Narrow the price range.">
        <Slider defaultValue={[20, 80]} />
      </FormField>
      <FormField label="Seats" name="error-seats" error="Only 3 seats are left.">
        <QuantitySelector value={seats} onChange={setSeats} />
      </FormField>
    </div>
  );
}
