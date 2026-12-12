import config from "./lead-intake/frontend-config.mjs";
import { handleLeadRequest } from "./lead-intake/src/frontend.mjs";

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/leads") return env.ASSETS.fetch(request);
    if (
      url.origin !== config.SITE_ORIGIN ||
      config.PUBLIC_LEADS_ENABLED !== "true" ||
      config.PRIVACY_APPROVED !== "true"
    ) {
      return Response.json({ ok: false }, { status: 503 });
    }
    return handleLeadRequest(
      request,
      { ...config, INTAKE: env.INTAKE },
      ctx,
      () => env.ASSETS.fetch(request),
    );
  },
};
