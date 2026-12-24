import React, { useId } from "react";
import { PHONE_COUNTRIES } from "../registration/registrationDraft.js";

/** Only editable household fields. Identity, ownership and billing are never form inputs. */
export default function ParentProfileFields({ value, onChange, disabled = false }) {
  const prefix = useId();
  const set = (key, next) => onChange({ ...value, [key]: next });
  const setChild = (id, key, next) => onChange({ ...value, children: value.children.map(child => child.id === id ? { ...child, [key]: next } : child) });
  const input = (key, label, maxLength, options = {}) => <label className="parent-profile-field" htmlFor={`${prefix}-${key}`}>
    <span>{label}</span><input id={`${prefix}-${key}`} name={key} maxLength={maxLength} required={["parentName", "phone"].includes(key)} value={value[key]} onChange={event => set(key, event.target.value)} {...options} />
  </label>;
  return <fieldset className="parent-profile-fields" disabled={disabled}>
    <legend>Parent or guardian details</legend>
    <p className="parent-profile-caption">Parent name, phone number, and each child’s name and age are required. Add other details when available.</p>
    <div className="parent-profile-field-grid">
      {input("parentName", "Parent or guardian name", 120, { autoComplete: "name" })}
      <label className="parent-profile-field" htmlFor={`${prefix}-phoneCountry`}><span>Phone country</span>
        <select id={`${prefix}-phoneCountry`} required value={value.phoneCountry} onChange={event => set("phoneCountry", event.target.value)}>
          <option value="">Choose country</option>{PHONE_COUNTRIES.map(country => <option key={country.code} value={country.code}>{country.name} ({country.dialCode})</option>)}
        </select>
      </label>
      {input("phone", "Phone number", 40, { type: "tel", autoComplete: "tel", placeholder: "+91…" })}
      {input("community", "Community or neighbourhood", 160)}
      <label className="parent-profile-field parent-profile-field-wide" htmlFor={`${prefix}-address`}><span>Address</span>
        <textarea id={`${prefix}-address`} maxLength={500} rows={3} autoComplete="street-address" value={value.address} onChange={event => set("address", event.target.value)} />
      </label>
    </div>
    {value.children.map((child, index) => <fieldset className="parent-profile-child-fields" key={child.id}>
      <legend>Child {value.children.length > 1 ? index + 1 : "details"}</legend>
      <div className="parent-profile-field-grid">
        {[["childName", "Child’s name", 120], ["age", "Current age in years", 2], ["school", "School (optional)", 160], ["sport", "Sport or programme", 80], ["community", "Coaching community or venue", 160]].map(([key, label, maxLength]) => <label className="parent-profile-field" key={key} htmlFor={`${prefix}-${child.id}-${key}`}>
          <span>{label}</span><input id={`${prefix}-${child.id}-${key}`} maxLength={maxLength} required={["childName", "age"].includes(key)} value={child[key]} inputMode={key === "age" ? "numeric" : undefined}
            onChange={event => setChild(child.id, key, event.target.value)} />
        </label>)}
      </div>
    </fieldset>)}
  </fieldset>;
}
