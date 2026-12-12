export async function onRequestGet({ env }) {
  return Response.json({
    product: "Pixora AI",
    release: "foundation-v1",
    status: "foundation",
    imageGeneration: env.AI ? "ready" : "not-configured",
    videoGeneration: "not-configured",
    imageModel: "@cf/black-forest-labs/flux-1-schnell",
    message: "Image generation provider configuration detected."
  }, {
    headers: { "Cache-Control": "no-store" }
  });
}