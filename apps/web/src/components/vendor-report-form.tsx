import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { copy } from "@/lib/copy";
import { enumLabels, enumOptions } from "@/lib/labels";
import { ErrorMessage } from "@/components/page-shell";

type EnumField = keyof typeof enumOptions;

const requiredFields: Exclude<EnumField, "vendorCategory">[] = [
  "footTraffic",
  "salesOutcome",
  "organizerQuality",
  "advertising",
  "weatherImpact",
];

type FormState = Record<EnumField, string>;

const initialState: FormState = {
  footTraffic: "decent",
  salesOutcome: "average",
  organizerQuality: "professional",
  advertising: "adequate",
  weatherImpact: "none",
  vendorCategory: "",
};

export function VendorReportForm({
  occurrenceId,
  onSubmitted,
}: {
  occurrenceId: string;
  onSubmitted: () => void;
}) {
  const [values, setValues] = useState<FormState>(initialState);
  const [wouldAttendAgain, setWouldAttendAgain] = useState<"yes" | "no" | "unspecified">(
    "unspecified",
  );
  const [notes, setNotes] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      api.submitVendorReport({
        occurrenceId: occurrenceId as never,
        footTraffic: values.footTraffic as never,
        salesOutcome: values.salesOutcome as never,
        organizerQuality: values.organizerQuality as never,
        advertising: values.advertising as never,
        weatherImpact: values.weatherImpact as never,
        vendorCategory: (values.vendorCategory || null) as never,
        wouldAttendAgain:
          wouldAttendAgain === "unspecified" ? null : wouldAttendAgain === "yes",
        seasonalNotes: null,
        vendorNotes: notes.trim() === "" ? null : notes.trim(),
        photos: null,
      }),
    onSuccess: () => {
      toast.success(copy.report.success);
      setValues(initialState);
      setNotes("");
      setWouldAttendAgain("unspecified");
      onSubmitted();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-border p-5">
      <div>
        <h2 className="text-lg font-semibold">{copy.report.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{copy.report.description}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {requiredFields.map((field) => (
          <SelectField
            key={field}
            id={field}
            label={copy.fields[field]}
            value={values[field]}
            options={enumOptions[field]}
            labels={enumLabels[field]}
            onChange={(next) => setValues((prev) => ({ ...prev, [field]: next }))}
          />
        ))}
        <SelectField
          id="vendorCategory"
          label={`${copy.fields.vendorCategory} (${copy.report.optional})`}
          value={values.vendorCategory}
          options={enumOptions.vendorCategory}
          labels={enumLabels.vendorCategory}
          includeEmpty
          onChange={(next) => setValues((prev) => ({ ...prev, vendorCategory: next }))}
        />
      </div>

      <fieldset>
        <legend className="text-sm font-medium">{copy.report.wouldAttendAgain}</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {(["yes", "no", "unspecified"] as const).map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="wouldAttendAgain"
                value={option}
                checked={wouldAttendAgain === option}
                onChange={() => setWouldAttendAgain(option)}
                className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
              {copy.report[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="vendorNotes" className="text-sm font-medium">
          {copy.report.notesLabel} ({copy.report.optional})
        </label>
        <textarea
          id="vendorNotes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={2000}
          rows={4}
          placeholder={copy.report.notesPlaceholder}
          className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
      </div>

      {mutation.isError ? (
        <ErrorMessage>
          {mutation.error instanceof Error ? mutation.error.message : copy.report.error}
        </ErrorMessage>
      ) : null}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {mutation.isPending ? copy.report.submitting : copy.report.submit}
      </button>
    </form>
  );
}

function SelectField({
  id,
  label,
  value,
  options,
  labels,
  onChange,
  includeEmpty = false,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  labels: Record<string, string>;
  onChange: (value: string) => void;
  includeEmpty?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {includeEmpty ? <option value="">-</option> : null}
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option] ?? option}
          </option>
        ))}
      </select>
    </div>
  );
}
