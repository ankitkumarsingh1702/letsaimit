import LeadConsent from "../../components/LeadConsent.jsx";
import { saveLead, newSubmissionId, ENQUIRY_CONSENT_VERSION } from "../../lib/leadCapture.js";
import ActionNotice from "../../components/ActionNotice.jsx";
import { clearEnquiryDraft, matchingEnquirySubmissionId, readEnquiryDraft, storeEnquiryDraft } from "../enquiries/enquiryDraft.js";
const WHATSAPP_URL = "https://wa.me/918868886074";
const PRIVACY_URL = "/privacy/";

const FIELD_ORDER = ["schoolName", "contactName", "city", "phone", "needs"];
const LIMITS = {
  schoolName: 120,
  contactName: 80,
  city: 100,
  phone: 24,
  needs: 500,
};
const REQUIRED_MESSAGES = {
  schoolName: "Enter your school's name.",
  contactName: "Enter your name.",
  city: "Enter your city.",
  phone: "Enter a phone number.",
};

function createSchoolEnquiryDraft() {
  return Object.fromEntries(FIELD_ORDER.map(name => [name, ""]));
}

function cleanValues(values = {}) {
  return Object.fromEntries(
    FIELD_ORDER.map((name) => [
      name,
      typeof values?.[name] === "string" ? values[name].trim() : "",
    ]),
  );
}

export function validateSchoolEnquiry(values = {}) {
  const cleaned = cleanValues(values);
  const errors = {};

  for (const name of FIELD_ORDER) {
    const value = cleaned[name];
    if (!value && REQUIRED_MESSAGES[name]) {
      errors[name] = REQUIRED_MESSAGES[name];
    } else if (value.length > LIMITS[name]) {
      errors[name] = `Use ${LIMITS[name]} characters or fewer.`;
    }
  }

  if (cleaned.phone && !errors.phone) {
    const digits = cleaned.phone.replace(/\D/g, "");
    if (
      !/^\+?[0-9 ()-]+$/.test(cleaned.phone) ||
      digits.length < 8 ||
      digits.length > 15
    ) {
      errors.phone = "Enter a valid phone number.";
    }
  }

  return errors;
}

export function buildSchoolEnquiryUrl(values = {}) {
  const details = cleanValues(values);
  const message = [
    "Hi Dhiraj, I'd like to discuss school fitness consultancy with LetsAimIt.",
    `School: ${details.schoolName}`,
    `Contact: ${details.contactName}`,
    `City: ${details.city}`,
    `Phone: ${details.phone}`,
    ...(details.needs ? [`Our needs: ${details.needs}`] : []),
    "We would like guidance for our existing PE team.",
    `Contact consent: agreed. Privacy version: ${ENQUIRY_CONSENT_VERSION}.`,
  ].join("\n");

  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export function createSchoolEnquiry(React, Arrow) {
  const h = React.createElement;

  return function SchoolEnquiry() {
    const [values, setValues] = React.useState(createSchoolEnquiryDraft);
    const valuesRef = React.useRef(values);
    valuesRef.current = values;
    const [errors, setErrors] = React.useState({});
    const [notice, setNotice] = React.useState(null);
    const [restored, setRestored] = React.useState(false);
    const [consent, setConsent] = React.useState(false);
    const [saveStatus, setSaveStatus] = React.useState("idle");
    const [saveError, setSaveError] = React.useState("");
    const submissionId = React.useRef(null);
    const pending = React.useRef(false);
    const saveErrorRef = React.useRef(null);
    const requestGeneration = React.useRef(0);
    React.useEffect(() => () => { requestGeneration.current += 1; }, []);
    React.useEffect(() => { if (saveError) saveErrorRef.current?.focus(); }, [saveError]);
    const fieldRefs = React.useRef({});
    React.useLayoutEffect(() => {
      const kept = readEnquiryDraft("school");
      if (!kept) return;
      setValues(kept.values);
      submissionId.current = kept.submissionId;
      setConsent(false);
      setRestored(true);
    }, []);

    function updateField(name, value) {
      const nextValues = { ...valuesRef.current, [name]: value };
      valuesRef.current = nextValues;
      setValues(nextValues);
      setNotice(null);
      setSaveStatus("idle"); setSaveError(""); submissionId.current = null;
      storeEnquiryDraft("school", nextValues);
      if (errors[name]) {
        const nextError = validateSchoolEnquiry(nextValues)[name];
        setErrors((previous) => {
          const next = { ...previous };
          if (nextError) next[name] = nextError;
          else delete next[name];
          return next;
        });
      }
    }

    async function submitEnquiry(event) {
      event.preventDefault();
      if (pending.current || saveStatus === "saving") return;
      const nextErrors = validateSchoolEnquiry(values);
      if (!consent) nextErrors.consent = "Please agree before continuing.";
      setErrors(nextErrors);
      setNotice(null);

      const invalidField = [...FIELD_ORDER, "consent"].find((name) => nextErrors[name]);
      if (invalidField) {
        requestAnimationFrame(() => {
          const input = fieldRefs.current[invalidField];
          input?.focus({ preventScroll: true });
          input
            ?.closest(".sk-field")
            ?.scrollIntoView({ block: "center", behavior: "auto" });
        });
        return;
      }

      const url = buildSchoolEnquiryUrl(values);
      setSaveError("");
      pending.current = true;
      setSaveStatus("saving");
      const generation = requestGeneration.current;
      try {
        submissionId.current ||= matchingEnquirySubmissionId("school", values) || newSubmissionId();
        // Persistence is best effort; restricted browsers still retain the in-memory ID.
        storeEnquiryDraft("school", values, { submissionId: submissionId.current });
        await saveLead("school", cleanValues(values), { agreed: true }, submissionId.current);
        if (requestGeneration.current === generation) {
          clearEnquiryDraft("school");
          setValues(createSchoolEnquiryDraft());
          setConsent(false);
          setErrors({});
          submissionId.current = null;
          setRestored(false);
          setSaveStatus("idle");
          setNotice({ handoffUrl: url });
        }
      } catch (error) {
        if (requestGeneration.current === generation) { setSaveStatus("error"); setSaveError(error.message); }
      } finally { pending.current = false; }
    }

    function field(name, label, options = {}) {
      const id = `school-${name}`;
      const errorId = `${id}-error`;
      const optional = name === "needs";
      const error = errors[name];
      const common = {
        id,
        name,
        value: values[name],
        maxLength: LIMITS[name],
        required: !optional,
        disabled: saveStatus === "saving",
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
        onChange: (event) => updateField(name, event.target.value),
        ref: (element) => {
          fieldRefs.current[name] = element;
        },
      };

      return h(
        "div",
        {
          className: `sk-field${optional ? " sk-field-wide" : ""}`,
          key: name,
        },
        h(
          "label",
          { htmlFor: id },
          label,
          optional
            ? h("span", { className: "sk-optional" }, " (optional)")
            : null,
        ),
        optional
          ? h("textarea", { ...common, rows: 3 })
          : h("input", { ...common, type: "text", ...options }),
        error ? h("p", { className: "sk-error", id: errorId }, error) : null,
      );
    }

    return h(
      "form",
      {
        className: "sk-form",
        noValidate: true,
        onSubmit: submitEnquiry,
        "aria-label": "School consultancy enquiry",
        "aria-busy": saveStatus === "saving" || undefined,
      },
      field("schoolName", "School name", { autoComplete: "organization" }),
      field("contactName", "Your name", { autoComplete: "name" }),
      field("city", "City", { autoComplete: "address-level2" }),
      field("phone", "Phone number", {
        type: "tel",
        inputMode: "tel",
        autoComplete: "tel",
      }),
      field("needs", "Your needs"),
      h(LeadConsent, {
        id: "school-consent", checked: consent, guardian: false, disabled: saveStatus === "saving",
        onChange: value => { setConsent(value); setErrors(previous => ({ ...previous, consent: "" })); setSaveStatus("idle"); setNotice(null); setSaveError(""); storeEnquiryDraft("school", values, { submissionId: submissionId.current }); },
        error: errors.consent,
        inputRef: element => { fieldRefs.current.consent = element; },
      }),
      h(
        "div",
        { className: "sk-form-actions sk-field-wide" },
        h(
          "button",
          {
            className: "btn btn-lime sk-button sk-button-lime sk-submit",
            type: "submit",
            disabled: saveStatus === "saving",
          },
          saveStatus === "saving" ? "Saving…" : saveError || submissionId.current ? "Retry save" : "Send enquiry",
          Arrow ? h(Arrow) : null,
        ),
        h(
          "p",
          { className: "sk-form-note" },
          "Send your enquiry to LetsAimIt. WhatsApp is optional after it’s saved.",
        ),
        h(
          "a",
          {
            className: "sk-privacy",
            href: PRIVACY_URL,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          "Privacy policy",
        ),
      ),
      restored ? h("p", { className: "fm-handoff-note sk-field-wide", role: "status" }, "Your enquiry details are restored. Confirm consent to send or safely retry.") : null,
      saveError ? h("div", { className: "fm-save-error sk-field-wide", role: "alert", tabIndex: -1, ref: saveErrorRef }, h("p", null, saveError)) : null,
      h(ActionNotice, {
        message: notice ? h(React.Fragment, null,
          h("strong", null, "School enquiry received"), h("br"),
          "We’ll be in touch about your school. ",
          h("a", { href: notice.handoffUrl, target: "_blank", rel: "noopener noreferrer" }, "Continue in WhatsApp")) : "",
        onDismiss: () => setNotice(null), duration: 10000, className: "school-enquiry-notice sk-field-wide",
      }),
    );
  };
}
