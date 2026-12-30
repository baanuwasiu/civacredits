import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PublicFrame, SuccessPanel } from "../components/PublicFrame";
import { Button, Card, Field, InlineNotice, SelectInput, TextArea, TextInput } from "../components/ui";
import { ApiError, registerVendor } from "../lib/api";
import type { Vendor } from "../lib/types";

const initialForm = {
  business_name: "",
  category: "",
  contact_name: "",
  phone: "",
  address: "",
  city: "Abuja",
  state: "FCT",
  lga: "",
  bank_name: "",
  bank_account_name: "",
  bank_account_number: "",
  payment_terms: "month_end",
  early_payout_discount: "0",
  full_name: "",
  email: "",
  password: "",
  password_confirm: "",
};

export default function RegisterVendorPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Vendor | null>(null);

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
      const vendor = await registerVendor({
        business_name: form.business_name.trim(),
        category: form.category.trim(),
        contact_name: form.contact_name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        lga: form.lga.trim(),
        bank_name: form.bank_name.trim(),
        bank_account_name: form.bank_account_name.trim(),
        bank_account_number: form.bank_account_number.trim(),
        payment_terms: form.payment_terms,
        early_payout_discount: Number(form.early_payout_discount || 0),
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setCreated(vendor);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit the vendor.");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <PublicFrame
        title="Your store is with CIVA."
        description="CIVA verifies the business and bank details before the storefront opens. Product listing and order management are Phase 2."
      >
        <SuccessPanel
          title="Verification requested."
          message="You can sign in now to see your verification status. CIVA will confirm the store profile, payout details and payment terms before the storefront opens."
        />
      </PublicFrame>
    );
  }

  return (
    <PublicFrame
      title="Register your store."
      description="Vendors reach salary-backed cooperative demand and are paid on the agreed cycle. CIVA verifies the store and bank details before activation."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}

        <Card>
          <div className="flex items-center gap-3">
            <span className="font-display text-sm italic text-orange">01</span>
            <h2 className="font-display text-xl text-ink">The store</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Business name" required>
                <TextInput
                  required
                  value={form.business_name}
                  onChange={(event) => setField("business_name", event.target.value)}
                  placeholder="Abuja Home Store"
                />
              </Field>
            </div>
            <Field label="Category" required>
              <TextInput
                required
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
                placeholder="Home and provisions"
              />
            </Field>
            <Field label="Contact name">
              <TextInput
                value={form.contact_name}
                onChange={(event) => setField("contact_name", event.target.value)}
                placeholder="Bala Sule"
              />
            </Field>
            <Field label="Store phone">
              <TextInput
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                placeholder="0800 000 0000"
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
            <Field label="State" required>
              <TextInput
                required
                value={form.state}
                onChange={(event) => setField("state", event.target.value)}
                placeholder="FCT"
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
              <Field label="Store address">
                <TextArea
                  value={form.address}
                  onChange={(event) => setField("address", event.target.value)}
                  placeholder="Wuse Market, Abuja"
                />
              </Field>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="font-display text-sm italic text-orange">02</span>
            <h2 className="font-display text-xl text-ink">Payout account</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Bank name" required>
              <TextInput
                required
                value={form.bank_name}
                onChange={(event) => setField("bank_name", event.target.value)}
                placeholder="Demo Bank"
              />
            </Field>
            <Field label="Account name" required>
              <TextInput
                required
                value={form.bank_account_name}
                onChange={(event) => setField("bank_account_name", event.target.value)}
                placeholder="Abuja Home Store Ltd"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Account number" required>
                <TextInput
                  required
                  value={form.bank_account_number}
                  onChange={(event) => setField("bank_account_number", event.target.value)}
                  placeholder="0123456789"
                  inputMode="numeric"
                />
              </Field>
            </div>
            <Field label="Payment preference" required>
              <SelectInput
                value={form.payment_terms}
                onChange={(event) => setField("payment_terms", event.target.value)}
              >
                <option value="month_end">Month-end settlement</option>
                <option value="early_payout">Early payout at a discount</option>
              </SelectInput>
            </Field>
            <Field
              label="Early-payout discount (%)"
              hint="Leave at 0 if you only want month-end settlement."
            >
              <TextInput
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={form.early_payout_discount}
                onChange={(event) => setField("early_payout_discount", event.target.value)}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="font-display text-sm italic text-orange">03</span>
            <h2 className="font-display text-xl text-ink">Owner account</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Full name" required>
                <TextInput
                  required
                  value={form.full_name}
                  onChange={(event) => setField("full_name", event.target.value)}
                  placeholder="Bala Sule"
                />
              </Field>
            </div>
            <Field label="Email address" required>
              <TextInput
                type="email"
                required
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="vendor@example.com"
              />
            </Field>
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
            Vendor activation is subject to CIVA verification. Product listing and order tools
            follow in Phase 2.
          </p>
          <Button type="submit" variant="teal" loading={submitting}>
            Submit store
            <ArrowRight size={16} />
          </Button>
        </div>
      </form>
    </PublicFrame>
  );
}
