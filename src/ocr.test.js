import { test } from "node:test";
import assert from "node:assert/strict";
import { runRecognition } from "./ocr.js";
test("language download failure rejects even when Tesseract initialization stays pending", async () => {
  const createWorker = (_lang, _oem, options) => {
    queueMicrotask(() => options.errorHandler("language download failed"));
    return new Promise(() => {});
  };
  await assert.rejects(
    runRecognition(createWorker, {}, () => {}, 500),
    /language download failed/,
  );
});
test("a silent worker cannot lock scanning forever", async () => {
  await assert.rejects(
    runRecognition(
      () => new Promise(() => {}),
      {},
      () => {},
      10,
    ),
    /timed out/,
  );
});
test("recognition failures terminate the initialized worker", async () => {
  let terminated = false;
  const createWorker = async () => ({
    setParameters: async () => {},
    recognize: async () => {
      throw new Error("bad image");
    },
    terminate: async () => {
      terminated = true;
    },
  });
  await assert.rejects(
    runRecognition(createWorker, {}, () => {}, 500),
    /bad image/,
  );
  assert.equal(terminated, true);
});
