import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchChainEvidence } from "../src/chain-evidence";
import { CHAIN_ID } from "../src/config";

const TX = `0x${"a".repeat(64)}`;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("statut du reçu RPC", () => {
  it.each([
    { status: "0x1", expected: true },
    { status: "0x0", expected: false },
    { status: undefined, expected: null },
    { status: null, expected: null },
    { status: "0x2", expected: null },
    { status: false, expected: null },
  ])("décode $status en $expected", async ({ status, expected }) => {
    const responses: Record<string, unknown> = {
      eth_chainId: `0x${CHAIN_ID.toString(16)}`,
      eth_getTransactionByHash: { hash: TX },
      eth_getTransactionReceipt: { transactionHash: TX, status },
    };
    vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
      const { method } = JSON.parse(init.body);
      return Response.json({ result: responses[method] });
    });

    const evidence = await fetchChainEvidence(TX);

    expect(evidence.transactionHash).toBe(TX);
    expect(evidence.receiptStatusOk).toBe(expected);
  });
});
