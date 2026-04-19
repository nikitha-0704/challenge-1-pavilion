# ... (base, deps, and builder stages remain the same) ...

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# 1. Copy the standalone output to the root of /app
COPY --from=builder /app/.next/standalone ./
# 2. Copy static and public files into the subfolder Next.js creates 
# Note: Next.js standalone usually puts the app entry in a folder named after your project root
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

USER nextjs

# Cloud Run/Build often overrides PORT, but we set a default
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# No need to change WORKDIR to a subfolder if standalone is at /app
CMD ["node", "server.js"]
