import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { installMockServer } from '../mock-server/install';
import { resetDb } from '../mock-server/db';
import { startSession } from '../mock-server/session/session';

installMockServer({ latencyMs: 0 });

// jsdom does not open and close dialogs yet.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

beforeEach(() => {
  resetDb();
  // Most tests are about the original screens. The others sign in as another customer.
  startSession('brainr');
});

afterEach(() => {
  cleanup();
});
