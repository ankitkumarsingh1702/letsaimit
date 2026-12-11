# Worker diagnostics

Notification, billing and coaching workers emit one terminal event per HTTP
invocation. Scheduler wake logs use a random UUID in `correlation`; the same UUID
travels in `X-LetsAimIt-Correlation` and is returned as `X-Request-Id`. Invalid
correlation headers are replaced with a fresh random UUID. These values describe
an invocation, never a customer, registration, invoice or email.

Worker events contain only a fixed stage, correlation, outcome, fixed reasons,
allowlisted bounded counts and elapsed milliseconds. Billing includes its existing
fixed durable-job failure codes; excluded work and unconfirmed acknowledgements
have separate count/reason tags. Parent attendance counts stay separate from staff
attendance. No request/provider body, recipient, name, filename, credential,
identity or raw exception is included. Logging failures cannot trigger a send retry.

The existing Postgres wake functions log a fixed scheduler stage, correlation,
queued/unavailable outcome, fixed reason, elapsed time and the numeric `pg_net`
request ID. That system request number can be matched to `net._http_response.id`
by an authorized operator; it is unrelated to any business record. Follow the
correlation into the function's console logs for the worker counts. A queued
request is not proof of worker execution, SMTP acceptance or inbox delivery.

Read-only investigation order: check the committed request/attendance/invoice,
then its authorized queue status; find the scheduler event and `pg_net` response;
then find the worker terminal event by correlation. Keep all private record and
credential values out of exported incident reports. A missing console event may
mean a gateway rejection or function/runtime failure before the handler started.
Provider platform invocation logs remain useful for that boundary.

Dispatch flags, retry budgets and delivery guarantees are unchanged. AMP remains
paused while its gate is off; staff link mail continues to use the configured
Gmail sender. Parent attendance retains its documented single send attempt,
including uncertain transport outcomes. Normal SMTP jobs retain their documented
at-least-once acknowledgement ambiguity.
