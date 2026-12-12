import assert from "node:assert/strict";
import test from "node:test";
import { onRequestPost } from "../functions/api/generate.js";

function requestWith(payload) {
  return new Request("https://pixora.test/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

test("image generation reports a missing Workers AI binding with 503", async () => {
  const response = await onRequestPost({
    request: requestWith({ type: "image", prompt: "A calendar on a wall" }),
    env: {}
  });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    error: "AI_BINDING_MISSING",
    message: "La liaison Cloudflare Workers AI est absente."
  });
});

test("image generation calls Flux and returns an image data URL for the front end", async () => {
  const encodedImage = "ZmFrZS1pbWFnZQ==";
  let model;
  let options;
  const response = await onRequestPost({
    request: requestWith({
      type: "image",
      prompt: "  A calendar on a wall  ",
      style: "photoreal"
    }),
    env: {
      AI: {
        async run(selectedModel, selectedOptions) {
          model = selectedModel;
          options = selectedOptions;
          return { image: encodedImage };
        }
      }
    }
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), {
    success: true,
    type: "image",
    model: "@cf/black-forest-labs/flux-1-schnell",
    image: `data:image/jpeg;base64,${encodedImage}`
  });
  assert.equal(model, "@cf/black-forest-labs/flux-1-schnell");
  assert.deepEqual(options, {
    prompt: "A calendar on a wall. Visual style: photorealistic photography, realistic details.",
    steps: 4
  });
});
