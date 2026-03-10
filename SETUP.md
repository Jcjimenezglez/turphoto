# Setup Supervideo

## 1. Variables de entorno

Copia `.env.example` a `.env.local` y completa con tus keys:

```bash
cp .env.example .env.local
```

### Clerk
- Dashboard: https://dashboard.clerk.com
- API Keys → Copiar **Publishable key** y **Secret key**

### Supabase
- Dashboard: https://supabase.com/dashboard
- Project Settings → API → **Project URL** y **anon public key**
- Project Settings → API → **service_role key** (solo para webhooks/server)

### Stripe
- Dashboard: https://dashboard.stripe.com
- Developers → API keys → **Publishable key** y **Secret key**
- Crear productos (Starter $39, Growth $69, Influencer $129) → Copiar **Price ID** de cada uno
- Developers → Webhooks → Add endpoint → `https://tu-dominio.vercel.app/api/webhooks/stripe` → Eventos: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` → Copiar **Signing secret**

## 2. Migración Supabase

En Supabase SQL Editor, ejecuta el contenido de `supabase/migrations/001_initial_schema.sql`.

O con CLI:
```bash
npx supabase link --project-ref TU_PROJECT_REF
npx supabase db push
```

## 3. Vercel

1. Sube el código a GitHub (si aún no)
2. Ve a https://vercel.com/new
3. Importa el repositorio Supervideo
4. Añade todas las variables de entorno
5. Deploy

Para desarrollo local: `npm run dev`
