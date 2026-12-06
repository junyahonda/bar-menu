export async function preprocessImage(file) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(2, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const data = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.data.length; i += 4) {
    let gray =
      0.299 * data.data[i] +
      0.587 * data.data[i + 1] +
      0.114 * data.data[i + 2];
    gray = Math.max(0, Math.min(255, (gray - 128) * 1.45 + 128));
    data.data[i] = data.data[i + 1] = data.data[i + 2] = gray;
  }
  context.putImageData(data, 0, 0);
  return canvas;
}
const OCR_CONNECTION_MESSAGE =
  "Reading a menu photo needs an internet connection the first time to load its reader. Connect and try again, or paste menu text — that works offline.";

export function ocrErrorMessage(error, online = true) {
  if (
    online === false ||
    error?.message === OCR_CONNECTION_MESSAGE ||
    /failed to fetch|network|download|(?:load|fetch|import).*(?:worker|script|language|wasm|module|traineddata)|(?:worker|language|traineddata|wasm).*(?:fail|error)/i.test(
      String(error?.message || error),
    )
  )
    return OCR_CONNECTION_MESSAGE;
  return "We couldn’t read this photo. Try a clear JPG or PNG, or paste the menu text below.";
}

export async function recognizeMenu(
  file,
  onProgress,
  online = globalThis.navigator?.onLine !== false,
) {
  if (!online) throw new Error(OCR_CONNECTION_MESSAGE);
  onProgress({ progress: 0, status: "Preparing your photo" });
  const image = await preprocessImage(file);
  const { createWorker } = await import("tesseract.js");
  return runRecognition(createWorker, image, onProgress);
}

export async function runRecognition(
  createWorker,
  image,
  onProgress,
  timeoutMs = 90_000,
) {
  let worker;
  let finished = false;
  let timer;
  let fail;
  const failure = new Promise((_, reject) => {
    fail = (error) =>
      reject(error instanceof Error ? error : new Error(String(error)));
    timer = setTimeout(
      () => fail(new Error("Photo recognition timed out")),
      timeoutMs,
    );
  });
  try {
    const initializing = createWorker("eng", 1, {
      workerPath: "/ocr/worker.min.js",
      corePath: "/ocr",
      langPath: "/ocr",
      logger: onProgress,
      errorHandler: fail,
    });
    // Tesseract 6 can report initialization failures only to errorHandler.
    // A late initialization must not leave a worker running after timeout.
    initializing.then(
      (ready) => {
        if (finished) ready.terminate();
      },
      () => {},
    );
    worker = await Promise.race([initializing, failure]);
    await Promise.race([
      worker.setParameters({ preserve_interword_spaces: "1" }),
      failure,
    ]);
    const { data } = await Promise.race([worker.recognize(image), failure]);
    return data.text;
  } finally {
    finished = true;
    clearTimeout(timer);
    if (worker) await worker.terminate();
  }
}
