'use client';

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/nim';

export function FormFieldErrorsDemo() {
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
      <FormField label="Due date" name="error-due-date" error="Pick a due date.">
        <DatePicker />
      </FormField>
    </div>
  );
}
