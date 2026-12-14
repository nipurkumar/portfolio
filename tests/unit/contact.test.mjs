import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { contactDraft } from '../../src/contact-draft.ts';

test('contact composition preserves message characters without permitting extra mailto parameters',()=>{
 const url=new URL(contactDraft('contact@example.invalid','A & B\r\nTeam','reply@example.invalid','Question? #1 & details'));
 assert.equal(url.pathname,'contact@example.invalid');
 assert.equal(url.searchParams.get('subject'),'Portfolio inquiry from A & B Team');
 assert.equal(url.searchParams.get('body'),'Question? #1 & details\n\nA & B Team · reply@example.invalid');
 assert.deepEqual([...url.searchParams.keys()],['subject','body']);
});
