import test from "node:test";
import assert from "node:assert/strict";
import { buildNewRequestEmail, buildNewEnquiryEmail, buildConsultingEnquiryEmail, buildDigestEmail } from "../supabase/functions/_shared/notification-email.js";

const dashboardOrigin = "https://uat.letsaimit.com";
const request = {
  id: "20000000-0000-4000-8000-000000000001", formType: "enrol",
  parentName: "Parent & Guardian", childName: "Child <name>", sport: "Basketball",
  community: "Community A", submittedAt: "2026-11-10T05:00:00+00:00",
};
const summary = {
  windowStartUtc: "2026-11-10T04:00:00Z", windowEndUtc: "2026-11-10T08:00:00Z", generatedAtUtc: "2026-11-10T08:05:00Z",
  newTrials: 3, newEnrolments: 2, acceptedDecisions: 1, declinedDecisions: 2, pendingRequests: 7,
};
function enquiry(formType = "school", patch = {}) {
  const data = formType === "school"
    ? { schoolName: "Synthetic School", contactName: "Adult Contact", phone: "+919876543210", city: "Bengaluru", role: "Principal", needs: "Basketball coaching" }
    : { societyName: "Synthetic Community", contactName: "Adult Contact", phone: "+919876543210", locality: "Whitefield", role: "Resident coordinator", childrenCount: "24", space: "Community court", message: "Weekend sessions" };
  Object.assign(data, patch);
  return { id: "30000000-0000-4000-8000-000000000001", formType,
    organizationName: formType === "school" ? data.schoolName : data.societyName,
    contactName: data.contactName, phone: data.phone, locality: formType === "school" ? data.city : data.locality,
    data, submittedAt: "2026-12-14T05:00:00+00:00" };
}

test("existing consulting enquiries preserve escaped full content, optional company and the original reply-only action", () => {
  const saved = { id: request.id, name: '<script>Contact & adult</script>', company: 'Example <company>', email: 'contact+tag@example.test', message: 'First line\r\n\tSecond line <img onerror="bad">', submittedAt: request.submittedAt };
  const email = buildConsultingEnquiryEmail({ enquiry: saved });
  assert.equal(email.subject, "LetsAimIt: New consulting enquiry");
  assert.match(email.html, /&lt;script&gt;Contact &amp; adult&lt;\/script&gt;/);
  assert.match(email.html, /Example &lt;company&gt;/);
  assert.match(email.html, /Second line &lt;img onerror=&quot;bad&quot;&gt;/);
  assert.match(email.html, /white-space:pre-wrap/);
  assert.doesNotMatch(email.html, /<script|<img|onerror="bad"/);
  assert.ok(email.text.includes(saved.message));
  assert.match(email.text, /Work email: contact\+tag@example.test/);
  assert.match(email.text, /Received \(IST\): .*10:30.*IST/);
  assert.deepEqual([...email.html.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ["mailto:contact%2Btag%40example.test"]);
  assert.deepEqual(Object.keys(email).sort(), ["html", "subject", "text"]);
  assert.doesNotMatch(email.html + email.text, /Accept:|Decline:|requestedDecision|billing|payment terms/i);
  const optional = buildConsultingEnquiryEmail({ enquiry: { ...saved, company: "" } });
  assert.doesNotMatch(optional.text, /Company:/);
});

test("consulting validation matches saved codepoint bounds, multiline rules and body-only Unicode separators", () => {
  const saved = { id: request.id, name: "Adult contact", company: "Company", email: "contact@example.test", message: "Message", submittedAt: request.submittedAt };
  for (const [name, maximum] of [["name", 100], ["company", 140], ["message", 5000]]) {
    const value = "🏀".repeat(maximum);
    assert.ok(buildConsultingEnquiryEmail({ enquiry: { ...saved, [name]: value } }).text.includes(value));
    assert.throws(() => buildConsultingEnquiryEmail({ enquiry: { ...saved, [name]: `${value}🏀` } }), TypeError);
  }
  const unicode = { ...saved, name: "\u2028Adult\u2029", company: "\u00a0Company\u00a0", message: "\u2028First\nSecond\u2029" };
  const email = buildConsultingEnquiryEmail({ enquiry: unicode });
  for (const name of ["name", "company", "message"]) assert.ok(email.text.includes(unicode[name]));
  for (const patch of [
    { id: `${request.id}\n` }, { id: null }, { name: "" }, { message: "" }, { message: "private\u0001message" },
    { company: "private\ncompany" }, { name: "private\tname" }, { email: "bad@example.test\r\nBcc:other@example.test" },
    { email: "a..b@example.test" }, { email: "contact@example.test?subject=injection" },
    { email: "a".repeat(65) + "@example.test" }, { submittedAt: "2026-02-30T05:00:00Z" },
  ]) assert.throws(() => buildConsultingEnquiryEmail({ enquiry: { ...saved, ...patch } }), error => error instanceof TypeError && !error.message.includes("private"));
});

test("school and community enquiry emails include every saved intake field and received IST", () => {
  for (const formType of ["school", "society"]) {
    const saved = enquiry(formType);
    const email = buildNewEnquiryEmail({ enquiry: saved, dashboardOrigin });
    assert.equal(email.subject, `LetsAimIt: New ${formType === "school" ? "school" : "community"} enquiry`);
    for (const value of Object.values(saved.data)) assert.ok(email.text.includes(value), value);
    assert.match(email.text, /Received \(IST\): .*10:30.*IST/);
    assert.deepEqual(Object.keys(email).sort(), ["html", "subject", "text"]);
    assert.doesNotMatch(email.html + email.text, /Accept:|Decline:|requestedDecision|requestId|billing|payment terms/i);
  }
  const optional = buildNewEnquiryEmail({ enquiry: enquiry("school", { role: "", needs: "" }), dashboardOrigin });
  assert.match(optional.text, /Role: Not provided\nNeeds: Not provided/);
  assert.match(buildNewEnquiryEmail({ enquiry: enquiry("society", { childrenCount: "Not sure", message: "" }), dashboardOrigin }).text, /Message: Not provided/);
});

test("enquiry content is escaped, preserves legitimate multiline body text and cannot choose links or headers", () => {
  const body = 'First line\r\nBcc: injected@example.test\n\t<img src=x onerror="bad"> & second line';
  const saved = enquiry("society", { societyName: '<a href="https://evil.test">Community</a>', contactName: "O'Neil & Adult", message: body });
  const email = buildNewEnquiryEmail({ enquiry: { ...saved, dashboardOrigin: "https://evil.test", url: "https://evil.test" }, dashboardOrigin });
  assert.match(email.html, /&lt;a href=&quot;https:\/\/evil.test&quot;&gt;Community&lt;\/a&gt;/);
  assert.match(email.html, /O&#39;Neil &amp; Adult/);
  assert.match(email.html, /&lt;img src=x onerror=&quot;bad&quot;&gt; &amp; second line/);
  assert.match(email.html, /white-space:pre-wrap/);
  assert.ok(email.text.includes(body));
  assert.equal(email.subject, "LetsAimIt: New community enquiry");
  assert.doesNotMatch(email.subject, /[\r\n]|injected/);
  assert.doesNotMatch(email.html, /<img|<a href="https:\/\/evil/);
  const links = [...email.html.matchAll(/href="([^"]+)"/g)].map(match => match[1].replaceAll("&amp;", "&"));
  assert.deepEqual(links, ["https://uat.letsaimit.com/admin/?view=enquiries"]);
  assert.match(buildNewEnquiryEmail({ enquiry: enquiry(), dashboardOrigin: "https://letsaimit.com/" }).text, /Open enquiries: https:\/\/letsaimit.com\/admin\/\?view=enquiries$/);
});

test("enquiry bounds count Unicode codepoints and preserve saved Unicode separators in bodies", () => {
  for (const [formType, fields] of [["school", { schoolName: 120, contactName: 80, city: 100, role: 80, needs: 500 }], ["society", { societyName: 120, contactName: 80, locality: 120, role: 80, space: 120, message: 500 }]]) {
    for (const [name, limit] of Object.entries(fields)) {
      const maximum = "🏀".repeat(limit);
      const email = buildNewEnquiryEmail({ enquiry: enquiry(formType, { [name]: maximum }), dashboardOrigin });
      assert.ok(email.text.includes(maximum));
      assert.throws(() => buildNewEnquiryEmail({ enquiry: enquiry(formType, { [name]: `${maximum}🏀` }), dashboardOrigin }), new RegExp(`enquiry ${name}`));
    }
  }
  for (const separator of ["\u2028", "\u2029"]) {
    const saved = enquiry("school", { schoolName: `Unicode${separator}School`, needs: `First${separator}Second` });
    const email = buildNewEnquiryEmail({ enquiry: saved, dashboardOrigin });
    assert.ok(email.text.includes(saved.data.schoolName));
    assert.ok(email.text.includes(saved.data.needs));
    assert.equal(email.subject, "LetsAimIt: New school enquiry");
  }
});

test("enquiry validation rejects unsupported controls while allowing SQL-trimmed multiline answers", () => {
  for (const [formType, names] of [["school", ["schoolName", "contactName", "city", "role"]], ["society", ["societyName", "contactName", "locality", "role", "space"]]]) {
    for (const name of names) for (const control of ["\n", "\r", "\t", "\u0000", "\u007f"]) {
      assert.throws(() => buildNewEnquiryEmail({ enquiry: enquiry(formType, { [name]: `private${control}value` }), dashboardOrigin }), error => error instanceof TypeError && !error.message.includes("private"));
    }
  }
  for (const [formType, name] of [["school", "needs"], ["society", "message"]]) {
    for (const control of ["\u0000", "\u000b", "\u007f"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: enquiry(formType, { [name]: `first${control}second` }), dashboardOrigin }), /Invalid enquiry/);
    const email = buildNewEnquiryEmail({ enquiry: enquiry(formType, { [name]: " \t\nFirst\nSecond\r\n\t " }), dashboardOrigin });
    assert.ok(email.text.includes(`${name === "needs" ? "Needs" : "Message"}: First\nSecond`));
  }
});

test("enquiry data shape, required fields and canonical phone/children count are validated before rendering", () => {
  for (const formType of ["school", "society"]) {
    const saved = enquiry(formType);
    for (const data of [null, [], { ...saved.data, extra: "unbounded" }, { ...saved.data, phone: undefined }]) {
      assert.throws(() => buildNewEnquiryEmail({ enquiry: { ...saved, data }, dashboardOrigin }), /Invalid enquiry/);
    }
    for (const name of Object.keys(saved.data)) {
      if (["needs", "message"].includes(name) || (formType === "school" && name === "role")) continue;
      assert.throws(() => buildNewEnquiryEmail({ enquiry: enquiry(formType, { [name]: "" }), dashboardOrigin }), /Invalid enquiry/);
    }
    for (const phone of ["+91 9876543210", "1234567", "1234567890123456", "++12345678", "12345678\r\nBcc:test@example.test"]) {
      assert.throws(() => buildNewEnquiryEmail({ enquiry: enquiry(formType, { phone }), dashboardOrigin }), /Invalid enquiry/);
    }
    for (const phone of ["12345678", "+123456789012345"]) assert.doesNotThrow(() => buildNewEnquiryEmail({ enquiry: enquiry(formType, { phone }), dashboardOrigin }));
  }
  for (const childrenCount of ["0", "10000", "01", "not sure", "2.5"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: enquiry("society", { childrenCount }), dashboardOrigin }), /childrenCount/);
  assert.doesNotThrow(() => buildNewEnquiryEmail({ enquiry: enquiry("society", { childrenCount: "9999" }), dashboardOrigin }));
});

test("enquiry DTO mirrors must match saved data and its identifier/type/time and target origin are bounded", () => {
  const saved = enquiry();
  for (const name of ["organizationName", "contactName", "phone", "locality"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: { ...saved, [name]: "different" }, dashboardOrigin }), /Invalid enquiry/);
  for (const id of [undefined, "not-a-uuid", "30000000-0000-4000-8000-000000000001\nBcc:test"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: { ...saved, id }, dashboardOrigin }), /enquiry id/);
  for (const formType of [undefined, "trial", "school\r\nBcc:test"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: { ...saved, formType }, dashboardOrigin }), /enquiry type/);
  for (const submittedAt of ["2026-02-30T05:00:00Z", "2026-12-14T25:00:00Z", "invalid"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: { ...saved, submittedAt }, dashboardOrigin }), /received time/);
  for (const invalidOrigin of ["http://letsaimit.com", "https://evil.test", "https://letsaimit.com.evil.test", "https://user@letsaimit.com", "https://letsaimit.com/redirect", "https://letsaimit.com?next=evil", "https://letsaimit.com#fragment"]) assert.throws(() => buildNewEnquiryEmail({ enquiry: saved, dashboardOrigin: invalidOrigin }), /dashboard origin/);
});

test("new-request content escapes every rendered field and preserves readable plain text", () => {
  const email = buildNewRequestEmail({ request: { ...request, parentName: '<script>alert("parent")</script>', childName: "O'Neil & Child", sport: '<img src=x onerror="bad">', community: '<a href="evil">Community</a>' }, dashboardOrigin });
  assert.match(email.html, /&lt;script&gt;alert\(&quot;parent&quot;\)&lt;\/script&gt;/);
  assert.match(email.html, /O&#39;Neil &amp; Child/);
  assert.match(email.html, /&lt;img src=x onerror=&quot;bad&quot;&gt;/);
  assert.match(email.html, /&lt;a href=&quot;evil&quot;&gt;Community&lt;\/a&gt;/);
  assert.doesNotMatch(email.html, /<script|<img|onerror="bad"/);
  assert.match(email.text, /O'Neil & Child/);
  assert.equal(email.subject, "LetsAimIt: New enrolment request");
  assert.doesNotMatch(email.subject, /[\r\n]/);
});

test("Accept and Decline navigate only to the configured dashboard with exact review intents", () => {
  const email = buildNewRequestEmail({ request: { ...request, dashboardOrigin: "https://evil.example", acceptUrl: "https://evil.example" }, dashboardOrigin });
  const links = [...email.html.matchAll(/href="([^"]+)"/g)].map(match => new URL(match[1].replaceAll("&amp;", "&")));
  assert.equal(links.length, 2);
  assert.deepEqual(links.map(url => url.searchParams.get("requestedDecision")), ["accept", "decline"]);
  for (const link of links) {
    assert.equal(link.origin, dashboardOrigin);
    assert.equal(link.pathname, "/admin/");
    assert.equal(link.searchParams.get("requestId"), request.id);
    assert.deepEqual([...link.searchParams.keys()], ["requestId", "requestedDecision"]);
    assert.doesNotMatch(link.href, /token|secret|api\/|decide_registration/);
  }
  assert.match(email.text, /saved only after you confirm it there/);
});

test("the configured production origin works without importing a row-supplied URL", () => {
  const email = buildNewRequestEmail({ request, dashboardOrigin: "https://letsaimit.com/" });
  assert.match(email.text, /https:\/\/letsaimit\.com\/admin\/\?requestId=/);
  assert.doesNotMatch(email.text, /uat\.letsaimit/);
});

test("registration body validation matches saved Unicode bounds and preserves body-only separators", () => {
  for (const [name, maximum] of [["parentName", 80], ["childName", 80], ["community", 120]]) {
    const value = "🏀".repeat(maximum);
    assert.ok(buildNewRequestEmail({ request: { ...request, [name]: value }, dashboardOrigin }).text.includes(value));
    assert.throws(() => buildNewRequestEmail({ request: { ...request, [name]: `${value}🏀` }, dashboardOrigin }), TypeError);
  }
  const saved = { ...request, parentName: "Parent\u2028Guardian", childName: "Child\t<name>", community: "\u00a0First\r\nSecond\u2029" };
  const email = buildNewRequestEmail({ request: saved, dashboardOrigin });
  for (const name of ["parentName", "childName", "community"]) assert.ok(email.text.includes(saved[name]));
  assert.match(email.html, /Child\t&lt;name&gt;/);
  assert.match(email.html, /white-space:pre-wrap/);
  const bodyOnly = buildNewRequestEmail({ request: { ...request, parentName: "Name\r\nBcc: victim@example.com" }, dashboardOrigin });
  assert.ok(bodyOnly.text.includes("Name\r\nBcc: victim@example.com"));
  assert.equal(bodyOnly.subject, "LetsAimIt: New enrolment request");
  assert.deepEqual(Object.keys(bodyOnly).sort(), ["html", "subject", "text"]);
});

test("unsupported registration body controls are rejected without echoing private input", () => {
  for (const name of ["parentName", "childName", "sport", "community"]) {
    for (const attack of ["Name\u0000victim", "Name\u000bvictim", "Name\u0085victim"]) {
      assert.throws(() => buildNewRequestEmail({ request: { ...request, [name]: attack }, dashboardOrigin }), error => error instanceof TypeError && !error.message.includes("victim"));
    }
  }
  assert.throws(() => buildNewRequestEmail({ request: { ...request, parentName: "x".repeat(81) }, dashboardOrigin }), /parent name/);
  assert.throws(() => buildNewRequestEmail({ request: { ...request, community: "x".repeat(121) }, dashboardOrigin }), /community/);
});

test("unsafe origins, request IDs, types and invalid calendar timestamps are rejected", () => {
  for (const invalidOrigin of ["http://uat.letsaimit.com", "javascript:alert(1)", "//uat.letsaimit.com", "https://user:password@uat.letsaimit.com", "https://uat.letsaimit.com/path", "https://uat.letsaimit.com?next=evil", "https://uat.letsaimit.com#fragment", "https://uat.letsaimit.com\n.evil.example"]) {
    assert.throws(() => buildNewRequestEmail({ request, dashboardOrigin: invalidOrigin }), /dashboard origin/);
  }
  assert.throws(() => buildNewRequestEmail({ request: { ...request, id: "id&requestedDecision=decline" }, dashboardOrigin }), /request id/);
  assert.throws(() => buildNewRequestEmail({ request: { ...request, formType: "enrol\r\nBcc: victim@example.com" }, dashboardOrigin }), /request type/);
  for (const submittedAt of ["2026-02-30T05:00:00Z", "2026-11-10T25:00:00Z", "2026-11-10 05:00:00", "invalid"]) {
    assert.throws(() => buildNewRequestEmail({ request: { ...request, submittedAt }, dashboardOrigin }), /received time/);
  }
});

test("trial email does not invent a child name and both formats show received IST time", () => {
  const email = buildNewRequestEmail({ request: { ...request, formType: "trial", childName: null }, dashboardOrigin });
  assert.equal(email.subject, "LetsAimIt: New trial request");
  assert.doesNotMatch(email.text, /Child:/);
  assert.match(email.text, /Received \(IST\): .*10:30/);
  assert.match(email.html, /Received \(IST\)/);
});

test("four-hour summary separates window activity from pending backlog snapshot", () => {
  const email = buildDigestEmail({ summary, dashboardOrigin });
  for (const line of ["New trial requests: 3", "New enrolment requests: 2", "Accepted decisions: 1", "Declined decisions: 2"]) assert.ok(email.text.includes(line));
  assert.match(email.text, /Pending requests as of .*1:35.*IST: 7/);
  assert.match(email.text, /Window: .*9:30.*1:30.*IST/);
  assert.match(email.text, /New requests and saved decisions are counted within this window/);
  assert.match(email.html, /href="https:\/\/uat\.letsaimit\.com\/admin\/"/);
  assert.doesNotMatch(email.text + email.html, /abandoned|unregistered|time spent|payment|revenue|attendance/i);
});

test("summary windows must be closed, UTC-aligned and exactly four hours", () => {
  for (const changed of [
    { windowEndUtc: "2026-11-10T09:00:00Z" },
    { windowStartUtc: "2026-11-10T04:30:00Z", windowEndUtc: "2026-11-10T08:30:00Z", generatedAtUtc: "2026-11-10T09:00:00Z" },
    { generatedAtUtc: "2026-11-10T07:59:59Z" },
    { windowStartUtc: "invalid" },
  ]) assert.throws(() => buildDigestEmail({ summary: { ...summary, ...changed }, dashboardOrigin }), /window|summary time/);
});

test("summary counts reject missing, negative, fractional, string and overflowing values", () => {
  for (const name of ["newTrials", "newEnrolments", "acceptedDecisions", "declinedDecisions", "pendingRequests"]) {
    for (const invalid of [undefined, -1, 1.5, "4", Infinity]) assert.throws(() => buildDigestEmail({ summary: { ...summary, [name]: invalid }, dashboardOrigin }), /count/);
  }
  assert.throws(() => buildDigestEmail({ summary: { ...summary, newTrials: Number.MAX_SAFE_INTEGER, newEnrolments: 1 }, dashboardOrigin }), /too large/);
});

test("helpers expose content only and never introduce recipient lists or send side effects", () => {
  for (const email of [buildNewRequestEmail({ request, dashboardOrigin }), buildDigestEmail({ summary, dashboardOrigin })]) {
    assert.deepEqual(Object.keys(email).sort(), ["html", "subject", "text"]);
    assert.equal(typeof email.subject, "string");
    assert.equal(typeof email.html, "string");
    assert.equal(typeof email.text, "string");
  }
});

test("late-only summary activity is labelled separately and never added to the four-hour counts", () => {
  const email = buildDigestEmail({ dashboardOrigin, summary: { ...summary, newTrials: 0, newEnrolments: 0, acceptedDecisions: 0, declinedDecisions: 0, lateNewTrials: 4, lateNewEnrolments: 1, lateAcceptedDecisions: 2, lateDeclinedDecisions: 3 } });
  for (const line of ["New trial requests: 0", "New enrolment requests: 0", "Accepted decisions: 0", "Declined decisions: 0", "Earlier trial requests: 4", "Earlier enrolment requests: 1", "Earlier accepted decisions: 2", "Earlier declined decisions: 3"]) assert.ok(email.text.includes(line));
  assert.match(email.html, /Carried forward: activity recorded earlier and first available since the previous summary/);
  assert.match(email.text, /separate from the window above/);
  assert.match(email.text, /IST: 7/);
});

test("absent or zero carry-forward values do not add a carry-forward section; present values are strict counts", () => {
  assert.doesNotMatch(buildDigestEmail({ summary, dashboardOrigin }).text, /Carried forward/);
  assert.doesNotMatch(buildDigestEmail({ summary: { ...summary, lateNewTrials: 0 }, dashboardOrigin }).html, /Carried forward/);
  for (const key of ["lateNewTrials", "lateNewEnrolments", "lateAcceptedDecisions", "lateDeclinedDecisions"]) {
    for (const invalid of [null, -1, 1.5, "1"]) assert.throws(() => buildDigestEmail({ summary: { ...summary, [key]: invalid }, dashboardOrigin }), /count/);
  }
});
