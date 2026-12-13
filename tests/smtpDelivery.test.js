import test from 'node:test';
import assert from 'node:assert/strict';
import { isDefiniteSmtpRejection } from '../supabase/functions/_shared/smtp-delivery.js';

test('only an explicit pre-accept SMTP rejection permits automatic delivery retry', () => {
  for (const command of ['CONN', 'AUTH PLAIN', 'MAIL FROM', 'RCPT TO', 'DATA']) {
    for (const responseCode of [421, 450, 535, 550, 554]) assert.equal(isDefiniteSmtpRejection({ command, responseCode }), true);
  }
  for (const error of [new Error('private SMTP timeout'), { code: 'ETIMEDOUT', command: 'DATA' },
    { responseCode: 250, command: 'DATA' }, { responseCode: 550, command: 'QUIT' },
    { responseCode: 550 }, { responseCode: '550', command: 'RCPT TO' }, { responseCode: 550, command: 'unknown' }]) {
    assert.equal(isDefiniteSmtpRejection(error), false);
  }
});
