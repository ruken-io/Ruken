// Payment: one machine for Join, the game page store, Extras while playing and buying in the apps (components.md
// section 9). `payNow` is a saved card, Apple Pay or Google Pay.
import { define } from "./machine.ts";

export const payment = define("choosing", {
  choosing: { card: "formLoading", payNow: "paying", crypto: "walletPick", store: "storeSheet" },
  formLoading: { failed: "formFailed", loaded: "filling" },
  formFailed: { retry: "formLoading" },
  filling: { complete: "ready" },
  ready: { pay: "paying" },
  paying: { paid: "paid", declined: "declined", offline: "offline" },
  declined: { retry: "paying", otherCard: "filling" },
  offline: {},
  walletPick: { thisDevice: "walletWaiting", otherPhone: "walletScan" },
  walletWaiting: { paid: "paid", no: "walletNo" },
  walletScan: { paid: "paid" },
  walletNo: {},
  storeSheet: { confirm: "storeWaiting", cancel: "storeCancelled" },
  storeWaiting: { paid: "paid", failed: "storeFailed" },
  storeCancelled: {},
  storeFailed: {},
  paid: {},
});

export type PaymentState = keyof typeof payment.table;
