# Contact adapter contract

`submitContact(payload)` accepts exactly four trimmed strings. Proposed future Sheet columns:

| Payload key | Sheet column | Required |
| --- | --- | --- |
| `name` | Name | Yes |
| `company` | Company | No; empty string allowed |
| `email` | Work email | Yes |
| `message` | How can I help? | Yes |

The current adapter resolves `{status: 'not-configured'}` without side effects. The caller preserves values and shows “Message not sent. Please use email below.”

Connect the user's future backend at the marked adapter boundary. Return `{status: 'sent'}` only after confirmed acceptance; only that result may clear fields. Rejections and unknown statuses remain failures and preserve values.
