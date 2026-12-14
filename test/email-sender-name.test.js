import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { EmailService } from '../services/messaging/EmailService.js';
import { EmailMailboxesService } from '../services/messaging/EmailMailboxesService.js';
import { validateEmailParty } from '../services/messaging/validateEmailParty.js';

function buildFakeSdk() {
  const calls = [];
  const fakeSdk = {
    validateParams(params, schema) {
      for (const key in schema) {
        if (params[key] === undefined && schema[key].required) {
          throw new Error(`Missing required parameter ${key}`);
        }
        if (params[key] !== undefined && params[key] !== null) {
          const expectedType = schema[key].type;
          const isValid =
            expectedType === 'array'
              ? Array.isArray(params[key])
              : typeof params[key] === expectedType;
          if (!isValid) {
            throw new Error(`Invalid type for parameter ${key}`);
          }
        }
      }
    },
  };
  fakeSdk[Symbol.for('unbound.sdk.request')] = async (endpoint, method, params) => {
    calls.push({ endpoint, method, params });
    return { ok: true, id: 'email-1' };
  };
  return { fakeSdk, calls };
}

describe('validateEmailParty', () => {
  test('accepts a bare address string', () => {
    assert.doesNotThrow(() => validateEmailParty('a@b.com', 'from'));
  });

  test('accepts a "Name <addr>" string', () => {
    assert.doesNotThrow(() =>
      validateEmailParty('Cameron Weeks <cameron@unbound.cx>', 'from'),
    );
  });

  test('accepts an { email, name } object', () => {
    assert.doesNotThrow(() =>
      validateEmailParty({ email: 'a@b.com', name: 'A B' }, 'from'),
    );
  });

  test('accepts an { address, name } object', () => {
    assert.doesNotThrow(() =>
      validateEmailParty({ address: 'a@b.com', name: 'A B' }, 'from'),
    );
  });

  test('accepts an array of mixed forms when allowArray is set', () => {
    assert.doesNotThrow(() =>
      validateEmailParty(
        ['a@b.com', { email: 'c@d.com', name: 'C D' }],
        'to',
        { allowArray: true },
      ),
    );
  });

  test('rejects an array when allowArray is not set', () => {
    assert.throws(() => validateEmailParty(['a@b.com'], 'from'), /expected/);
  });

  test('rejects a bad type (number)', () => {
    assert.throws(() => validateEmailParty(42, 'from'), /Invalid type/);
  });

  test('rejects an object missing both email and address', () => {
    assert.throws(() => validateEmailParty({ name: 'A B' }, 'from'), /Invalid type/);
  });

  test('rejects a bad item inside an array', () => {
    assert.throws(
      () => validateEmailParty(['a@b.com', 42], 'to', { allowArray: true }),
      /to\[1\]/,
    );
  });

  test('throws when required and missing', () => {
    assert.throws(
      () => validateEmailParty(undefined, 'from', { required: true }),
      /Missing required parameter from/,
    );
  });

  test('does not throw when optional and missing', () => {
    assert.doesNotThrow(() => validateEmailParty(undefined, 'from'));
  });
});

describe('EmailService.send — party forms pass through unchanged', () => {
  test('bare string from/to', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.send({ from: 'a@b.com', to: 'c@d.com', subject: 'hi' });
    assert.equal(calls[0].endpoint, '/messaging/email');
    assert.equal(calls[0].params.body.from, 'a@b.com');
    assert.equal(calls[0].params.body.to, 'c@d.com');
  });

  test('"Name <addr>" string from', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.send({
      from: 'Cameron Weeks <cameron@unbound.cx>',
      to: 'c@d.com',
      subject: 'hi',
    });
    assert.equal(calls[0].params.body.from, 'Cameron Weeks <cameron@unbound.cx>');
  });

  test('object from no longer throws, forwarded unchanged', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    const fromObj = { email: 'cameron@unbound.cx', name: 'Cameron Weeks' };
    await svc.send({ from: fromObj, to: 'c@d.com', subject: 'hi' });
    assert.deepEqual(calls[0].params.body.from, fromObj);
  });

  test('array of to/cc/bcc forwarded unchanged', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    const to = ['a@b.com', { address: 'c@d.com', name: 'C D' }];
    const cc = ['e@f.com'];
    const bcc = [{ email: 'g@h.com' }];
    await svc.send({ from: 'x@y.com', to, cc, bcc, subject: 'hi' });
    assert.deepEqual(calls[0].params.body.to, to);
    assert.deepEqual(calls[0].params.body.cc, cc);
    assert.deepEqual(calls[0].params.body.bcc, bcc);
  });

  test('bad type still throws', async () => {
    const { fakeSdk } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await assert.rejects(() => svc.send({ from: 42, to: 'c@d.com', subject: 'hi' }));
  });

  test('useMailboxSenderName forwarded when given', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.send({
      from: 'x@y.com',
      to: 'c@d.com',
      subject: 'hi',
      useMailboxSenderName: true,
    });
    assert.equal(calls[0].params.body.useMailboxSenderName, true);
  });

  test('useMailboxSenderName absent from body when not given', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.send({ from: 'x@y.com', to: 'c@d.com', subject: 'hi' });
    assert.ok(!('useMailboxSenderName' in calls[0].params.body));
  });

  test('draftId-only send (no from/to/subject) still works', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.send({ draftId: 'draft-1' });
    assert.equal(calls[0].params.body.draftId, 'draft-1');
  });
});

describe('EmailService.createDraft — party forms + flag', () => {
  test('object from, array to, flag forwarded', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    const from = { email: 'x@y.com', name: 'X Y' };
    const to = ['a@b.com', 'c@d.com'];
    await svc.createDraft({ from, to, useMailboxSenderName: true });
    assert.equal(calls[0].endpoint, '/messaging/email/drafts');
    assert.deepEqual(calls[0].params.body.from, from);
    assert.deepEqual(calls[0].params.body.to, to);
    assert.equal(calls[0].params.body.useMailboxSenderName, true);
  });

  test('useMailboxSenderName absent when not given', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.createDraft({ from: 'a@b.com' });
    assert.ok(!('useMailboxSenderName' in calls[0].params.body));
  });

  test('bad type still throws', async () => {
    const { fakeSdk } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await assert.rejects(() => svc.createDraft({ from: 42 }));
  });
});

describe('EmailService.updateDraft — party forms + flag', () => {
  test('"Name <addr>" from, flag forwarded', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.updateDraft('draft-1', {
      from: 'Cameron Weeks <cameron@unbound.cx>',
      useMailboxSenderName: false,
    });
    assert.equal(calls[0].endpoint, '/messaging/email/drafts/draft-1');
    assert.equal(calls[0].params.body.from, 'Cameron Weeks <cameron@unbound.cx>');
    assert.equal(calls[0].params.body.useMailboxSenderName, false);
  });

  test('useMailboxSenderName absent when not given', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await svc.updateDraft('draft-1', { subject: 'new subject' });
    assert.ok(!('useMailboxSenderName' in calls[0].params.body));
  });

  test('bad type still throws', async () => {
    const { fakeSdk } = buildFakeSdk();
    const svc = new EmailService(fakeSdk);
    await assert.rejects(() => svc.updateDraft('draft-1', { from: [] }));
  });
});

describe('EmailMailboxesService — senderNameMode / senderName', () => {
  test('create() forwards senderNameMode and senderName', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailMailboxesService(fakeSdk);
    await svc.create({ senderNameMode: 'custom', senderName: 'Support Team' });
    assert.equal(calls[0].params.body.senderNameMode, 'custom');
    assert.equal(calls[0].params.body.senderName, 'Support Team');
  });

  test('update() forwards senderNameMode and senderName', async () => {
    const { fakeSdk, calls } = buildFakeSdk();
    const svc = new EmailMailboxesService(fakeSdk);
    await svc.update('mb-1', { senderNameMode: 'none' });
    assert.equal(calls[0].params.body.senderNameMode, 'none');
  });

  test('create() rejects a non-string senderNameMode', async () => {
    const { fakeSdk } = buildFakeSdk();
    const svc = new EmailMailboxesService(fakeSdk);
    await assert.rejects(() => svc.create({ senderNameMode: 123 }));
  });
});
