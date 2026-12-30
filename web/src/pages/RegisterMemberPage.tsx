import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PublicFrame, SuccessPanel } from "../components/PublicFrame";
import { Button, Card, Field, InlineNotice, TextInput } from "../components/ui";
import { ApiError, registerMember } from "../lib/api";
import type { Member } from "../lib/types";

const initialForm = {
  cooperative_code: "",
  full_name: "",
  email: "",
  phone: "",
  staff_id: "",
  department: "",
  employer: "",
  state: "FCT",
  city: "Abuja",
  area: "",
  password: "",
  password_confirm: "",
};

export default function RegisterMemberPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Member | null>(null);

  function setField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (form.password !== form.password_confirm) {
      setError("The passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const member = await registerMember({
        cooperative_code: form.cooperative_code.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        staff_id: form.staff_id.trim(),
        department: form.department.trim(),
        employer: form.employer.trim(),
        state: form.state.trim(),
        city: form.city.trim(),
        area: form.area.trim(),
        password: form.password,
      });
      setCreated(member);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit the member registration.");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <PublicFrame
        title="Your registration is with your cooperative."
        description="A cooperative administrator must approve the membership before CIVA can set a monthly credit line."
      >
        <SuccessPanel
          title="Waiting for cooperative approval."
          message="You can sign in now to see your status. Once approved, your cooperative administrator will set the monthly credit line; the CIVA minimum is ₦100,000."
        />
      </PublicFrame>
    );
  }

  return (
    <PublicFrame
      title="Join your cooperative on CIVA."
      description="Use the cooperative code from your administrator. Registration is reviewed by the cooperative before a credit line is assigned."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}

        <Card>
          <div className="flex items-center gap-3">
            <span className="font-display text-sm italic text-orange">01</span>
            <h2 className="font-display text-xl text-ink">Your cooperative</h2>
          </div>
          <div className="mt-5">
            <Field
              label="Cooperative code"
              required
              hint="Your administrator can share this code. It looks like CIVA-ABC123."
            >
              <TextInput
                required
                value={form.cooperative_code}
                onChange={(event) => setField("cooperative_code", event.target.value.toUpperCase())}
                placeholder="CIVA-ABC123"
                className="font-mono uppercase tracking-wider"
              />
            </Field>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="font-display text-sm italic text-orange">02</span>
            <h2 className="font-display text-xl text-ink">Your details</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Full name" required>
                <TextInput
                  required
                  value={form.full_name}
                  onChange={(event) => setField("full_name", event.target.value)}
                  placeholder="Musa Ibrahim"
                />
              </Field>
            </div>
            <Field label="Email address" required>
              <TextInput
                type="email"
                required
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Phone number">
              <TextInput
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                placeholder="0800 000 0000"
              />
            </Field>
            <Field label="Staff ID">
              <TextInput
                value={form.staff_id}
                onChange={(event) => setField("staff_id", event.target.value)}
                placeholder="FCT/CS/1042"
              />
            </Field>
            <Field label="Department">
              <TextInput
                value={form.department}
                onChange={(event) => setField("department", event.target.value)}
                placeholder="Finance"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Employer or agency">
                <TextInput
                  value={form.employer}
                  onChange={(event) => setField("employer", event.target.value)}
                  placeholder="FCT Civil Service"
                />
              </Field>
            </div>
            <Field label="City">
              <TextInput
                value={form.city}
                onChange={(event) => setField("city", event.target.value)}
                placeholder="Abuja"
              />
            </Field>
            <Field label="State">
              <TextInput
                value={form.state}
                onChange={(event) => setField("state", event.target.value)}
                placeholder="FCT"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Area or neighbourhood">
                <TextInput
                  value={form.area}
                  onChange={(event) => setField("area", event.target.value)}
                  placeholder="Garki"
                />
              </Field>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="font-display text-sm italic text-orange">03</span>
            <h2 className="font-display text-xl text-ink">Create a password</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Password" required hint="At least 8 characters.">
              <TextInput
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => setField("password", event.target.value)}
              />
            </Field>
            <Field label="Confirm password" required>
              <TextInput
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password_confirm}
                onChange={(event) => setField("password_confirm", event.target.value)}
              />
            </Field>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-xs leading-relaxed text-ink/45">
            No member funds are held by CIVA. Your cooperative sets the credit line and owns
            recovery.
          </p>
          <Button type="submit" variant="teal" loading={submitting}>
            Submit membership
            <ArrowRight size={16} />
          </Button>
        </div>
      </form>
    </PublicFrame>
  );
}
