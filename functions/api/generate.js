export async function onRequestPost(context) {
  let payload;

  try {
    payload = await context.request.json();
  } catch {
    return Response.json({
      error: "INVALID_JSON",
      message: "Le contenu de la requête est invalide."
    }, { status: 400 });
  }

  const type = payload?.type;
  const prompt = typeof payload?.prompt === "string"
    ? payload.prompt.trim()
    : "";

  if (!["image", "video"].includes(type)) {
    return Response.json({
      error: "INVALID_TYPE",
      message: "Type de génération invalide."
    }, { status: 400 });
  }

  if (!prompt || prompt.length > 1600) {
    return Response.json({
      error: "INVALID_PROMPT",
      message: "La description doit contenir entre 1 et 1600 caractères."
    }, { status: 400 });
  }

  if (type === "video") {
    return Response.json({
      error: "VIDEO_PROVIDER_NOT_CONFIGURED",
      message: "Le moteur vidéo n'est pas encore connecté."
    }, { status: 501 });
  }

  if (!context.env?.AI) {
    return Response.json({
      error: "AI_BINDING_MISSING",
      message: "La liaison Cloudflare Workers AI est absente."
    }, { status: 503 });
  }

  const styles = {
    cinematic: "cinematic composition, dramatic lighting",
    photoreal: "photorealistic photography, realistic details",
    "3d": "high quality 3D render",
    illustration: "detailed digital illustration",
    anime: "anime art style"
  };

  const style = styles[payload?.style] || styles.cinematic;
  const fullPrompt = `${prompt}. Visual style: ${style}.`;

  try {
    const result = await context.env.AI.run(
      "@cf/black-forest-labs/flux-1-schnell",
      {
        prompt: fullPrompt,
        steps: 4
      }
    );

    if (!result?.image) {
      throw new Error("Le moteur n'a retourné aucune image.");
    }

    return Response.json({
      success: true,
      type: "image",
      model: "@cf/black-forest-labs/flux-1-schnell",
      image: `data:image/jpeg;base64,${result.image}`
    }, {
      headers: { "Cache-Control": "no-store" }
    });

  } catch (error) {
    console.error("Pixora Workers AI error:", error);

    return Response.json({
      error: "GENERATION_FAILED",
      message: "La génération a échoué. Vérifiez votre compte Cloudflare, le quota disponible et la disponibilité du moteur."
    }, { status: 502 });
  }
}