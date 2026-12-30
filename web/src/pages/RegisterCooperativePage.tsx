import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PublicFrame, SuccessPanel } from "../components/PublicFrame";
import {
  Button,
  Card,
  Field,
  InlineNotice,
  SelectInput,
  TextArea,
  TextInput,
} from "../components/ui";
import { ApiError, registerCooperative } from "../lib/api";
import type { Cooperative } from "../lib/types";

const initialForm = {
  name: "",
  registration_number: "",
  email: "",
  phone: "",
  state: "FCT",
  lga: "",
  city: "Abuja",
  address: "",
  recovery_due_day: "25",
  recovery_terms: "",
  admin_full_name: "",
  admin_email: "",
  admin_phone: "",
  admin_password: "",
  admin_password_confirm: "",
};

export default function RegisterCooperativePage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Cooperative | null>(null);

  function setField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (form.admin_password !== form.admin_password_confirm) {
      setError("The administrator passwords do not match.");
      return;
    }
    if (form.admin_password.length < 8) {
      setError("The administrator password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const cooperative = await registerCooperative({
        name: form.name.trim(),
        registration_number: form.registration_number.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        state: form.state.trim(),
        lga: form.lga.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        recovery_due_day: Number(form.recovery_due_day),
        recovery_terms: form.recovery_terms.trim(),
        admin: {
          full_name: form.admin_full_name.trim(),
          email: form.admin_email.trim(),
          phone: form.admin_phone.trim(),
          password: form.admin_password,
        },
      });
      setCreated(cooperative);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit the cooperative.");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <PublicFrame
        title="Your cooperative is with CIVA."
        description="Keep the cooperative code safe. Members need it to register, and the cooperative administrator can sign in now to track verification."
      >
        <SuccessPanel
          title="Verification requested."
          message="CIVA will review the registration, recovery terms and signed agreement reference. A cooperative cannot offer credit before that review is complete."
          detail={`Cooperative code: ${created.code}`}
        />
      </PublicFrame>
    );
  }

  return (
    <PublicFrame
      title="Register your cooperative."
      description="Start with the cooperative, its recovery terms and a primary administrator account. CIVA verifies the organisation before any member credit is committed."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}

        <Card>
          <SectionTitle number="01" title="The cooperative" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Cooperative name" required>
                <TextInput
                  required
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="FCT Civil Service Staff Cooperative"
                />
              </Field>
            </div>
            <Field label="Registration number" required>
              <TextInput
                required
                value={form.registration_number}
                onChange={(event) => setField("registration_number", event.target.value)}
                placeholder="FCT/CSSC/2026/001"
              />
            </Field>
            <Field label="State" required>
              <TextInput
                required
                value={form.state}
                onChange={(event) => setField("state", event.target.value)}
                placeholder="FCT"
              />
            </Field>
            <Field label="City" required>
              <TextInput
                required
                value={form.city}
                onChange={(event) => setField("city", event.target.value)}
                placeholder="Abuja"
              />
            </Field>
            <Field label="LGA">
              <TextInput
                value={form.lga}
                onChange={(event) => setField("lga", event.target.value)}
                placeholder="Abuja Municipal"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Head office address">
                <TextInput
                  value={form.address}
                  onChange={(event) => setField("address", event.target.value)}
                  placeholder="Area 11, Garki, Abuja"
                />
              </Field>
            </div>
            <Field label="Cooperative email">
              <TextInput
                type="email"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="info@cooperative.org"
              />
            </Field>
            <Field label="Cooperative phone">
              <TextInput
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                placeholder="0800 000 0000"
              />
            </Field>
          </div>
        </Card>

        <Card>
          <SectionTitle number="02" title="Recovery terms" />
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/55">
            CIVA does not chase individual members. The cooperative recovers and settles on the
            agreed schedule. The signed recovery agreement must be recorded by CIVA before any
            credit line is set.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-[180px_1fr]">
            <Field label="Recovery due day" required hint="Day of each month.">
              <SelectInput
                required
                value={form.recovery_due_day}
                onChange={(event) => setField("recovery_due_day", event.target.value)}
              >
                {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => (
                  <option key={day} value={day}>
                    Day {day}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field
              label="How recovery works"
              required
              hint="Example: approved monthly credit is recovered through the cooperative's payroll channel and settled to CIVA by the due date."
            >
              <TextArea
                required
                value={form.recovery_terms}
                onChange={(event) => setField("recovery_terms", event.target.value)}
                placeholder="Describe the cooperative's recovery and settlement process."
              />
            </Field>
          </div>
        </Card>

        <Card>
          <SectionTitle number="03" title="Primary administrator" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Full name" required>
                <TextInput
                  required
                  value={form.admin_full_name}
                  onChange={(event) => setField("admin_full_name", event.target.value)}
                  placeholder="Amina Bello"
                />
              </Field>
            </div>
            <Field label="Admin email" required>
              <TextInput
                type="email"
                required
                value={form.admin_email}
                onChange={(event) => setField("admin_email", event.target.value)}
                placeholder="admin@cooperative.org"
              />
            </Field>
            <Field label="Admin phone">
              <TextInput
                value={form.admin_phone}
                onChange={(event) => setField("admin_phone", event.target.value)}
                placeholder="0800 000 0000"
              />
            </Field>
            <Field label="Password" required hint="At least 8 characters.">
              <TextInput
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.admin_password}
                onChange={(event) => setField("admin_password", event.target.value)}
              />
            </Field>
            <Field label="Confirm password" required>
              <TextInput
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.admin_password_confirm}
                onChange={(event) => setField("admin_password_confirm", event.target.value)}
              />
            </Field>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-xs leading-relaxed text-ink/45">
            The cooperative can sign in immediately to see its verification status. Member
            registration opens after CIVA activates the cooperative.
          </p>
          <Button type="submit" variant="teal" loading={submitting}>
            Submit for verification
            <ArrowRight size={16} />
          </Button>
        </div>
      </form>
    </PublicFrame>
  );
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-display text-sm italic text-orange">{number}</span>
      <h2 className="font-display text-xl text-ink">{title}</h2>
    </div>
  );
}
