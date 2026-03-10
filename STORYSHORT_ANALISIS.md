# Análisis StoryShort.ai – Guía para Replicar

Análisis funcional de [StoryShort.ai](https://storyshort.ai/) para replicar el producto. Contexto: experiencia previa en [Woxo.tech](https://woxo.tech/).

---

## 1. ¿Qué hace StoryShort? (Producto en 1 frase)

**Genera vídeos virales faceless para TikTok/YouTube usando IA**  
Flujo: idea → guion IA → imágenes IA → audio IA → subtítulos → vídeo final listo para publicar.

---

## 2. Flujo principal del usuario

```
[Prompt/Idea] → [Guion IA] → [Generar imágenes] → [Imagen a vídeo] → [Voiceover IA] → [Música + Subtítulos] → [Vídeo listo]
```

### Pasos del workflow

1. **Input**
   - Texto / prompt (idea)
   - Opción de subir imagen y convertirla en vídeo
2. **Guion**
   - Guion generado por IA (GPT‑5 según landing)
3. **Imágenes**
   - Generación con modelos avanzados
   - Estilos: documental, anime, ink, realista, etc.
4. **Imagen → vídeo**
   - Animar imágenes fijas (Image-to-Video)
   - Modelos: Sora 2, Veo 3, Wan 2.5
5. **Voiceover**
   - ElevenLabs + voces OpenAI
   - Voces tipo: Adam, Charlotte, Will, Bryan, Audrey, Josh
6. **Postproducción**
   - Música de fondo (library amplia)
   - Subtítulos configurables
7. **Output y distribución**
   - Exportar sin marca de agua
   - Auto-post a TikTok y YouTube

---

## 3. Funcionalidades (feature list)

### Core

| Feature | Descripción |
|---------|-------------|
| Text-to-Video | Prompt → guion → imágenes → vídeo en 1–2 min |
| Image-to-Video | Subir imagen y convertirla en vídeo animado |
| AI Script | Guion generado por IA a partir de la idea |
| AI Images | Imágenes realistas con modelos avanzados |
| AI Voiceover | ElevenLabs + OpenAI voices |
| Subtítulos | Subtítulos configurables |
| Música de fondo | Biblioteca de miles de canciones |
| Auto-post | Publicar en TikTok y YouTube |

### Modelos de vídeo

- **Sora 2** (OpenAI): creativo, generación más ilimitada
- **Veo 3** (Google): más fidelidad visual
- **Wan 2.5**: más rápido, integra imágenes IA

### Tipos de contenido

- Faceless Stories (Shorts / TikTok)
- Long-form (documentales 10–30 min)
- AI ASMR
- Italian Brainrot (memes estilo italiano)
- Sora UGC (contenido estilo UGC)
- AI Influencer
- AI Ads
- Anime
- Anatomy
- Music videos

### Sistema de créditos

- Sora 2: 20 créditos/vídeo  
- Veo 3: 50 créditos/vídeo  
- Wan 2.5: 10 créditos/vídeo  

### Planes (Pricing)

| Plan | Precio | Vídeos/mes | Series | Créditos |
|------|--------|------------|--------|----------|
| Starter | $39 | 40 | 1 | 400 |
| Growth | $69 | 120 | 2 | 1200 |
| Influencer | $129 | 240 | 3 | 2400 |
| Ultra | $199 | 500 | 4 | 5000 |

Incluido en todos: UGC, long-form, Auto-Post, sin watermark, música, contenido IA, voiceovers.

---

## 4. StoryShort vs Woxo (resumen)

| Aspecto | StoryShort | Woxo |
|---------|------------|------|
| **Modelos vídeo** | Sora 2, Veo 3, Wan 2.5 | Propios/slide + premium |
| **Voiceover** | ElevenLabs + OpenAI | IA propia |
| **Image-to-Video** | Sí, central | Sí (slideshow) |
| **Long-form** | 10–30 min | Enfocado en Shorts |
| **Variedad formatos** | Muy amplia (ASMR, Brainrot, UGC, etc.) | Más enfocado en Shorts |
| **Pricing** | $39–199/mes | $25–50/mes |
| **Créditos** | Por modelo/vídeo | 500–2000/mes |
| **Integraciones** | — | Zapier |
| **Auto-post** | TikTok + YouTube | YouTube principalmente |

StoryShort pone más énfasis en:
- Múltiples modelos de vídeo (Sora, Veo, Wan)
- Muchos formatos/tools especializados
- Imagen → vídeo como pilar
- ElevenLabs para voz
- Long-form
- Pricing más alto

---

## 5. Stack técnico probable (speculation)

### Frontend
- React / Next.js
- Reproductor de vídeo y timeline
- Editor de subtítulos
- Selector de voces y estilos

### Backend
- API para orquestar modelos externos
- Jobs para generación (guion → imágenes → vídeo → audio)
- Sistema de créditos y límites
- Auth (Clerk u otro)

### Servicios externos (probables)
- OpenAI: guion (GPT), voces
- ElevenLabs: voz
- Google: Veo 3
- OpenAI / partners: Sora 2
- Kling / Runway / Wan: Image-to-Video
- Stripe: pagos

### Infraestructura
- Cola de jobs (generación de vídeo)
- Almacenamiento: S3/GCS o similar
- CDN para streaming

---

## 6. Arquit ectura sugerida para Supervideo

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js)                        │
│  Landing • Dashboard • Editor • Preview • Publish • Settings      │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API / Backend (Next.js API)                  │
│  Auth • Projects • Jobs • Credits • Billing • Webhooks          │
└─────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
            ┌───────────┐   ┌───────────┐   ┌───────────┐
            │  OpenAI   │   │ ElevenLabs│   │  Stripe   │
            │ GPT + TTS │   │  Voice    │   │  Billing  │
            └───────────┘   └───────────┘   └───────────┘
                    │               │
                    └───────────────┼───────────────┐
                                    ▼               ▼
                            ┌───────────┐   ┌───────────┐
                            │ Runway /  │   │  Supabase │
                            │ Replicate │   │  DB + Auth│
                            │ (Video)   │   └───────────┘
                            └───────────┘
```

---

## 7. MVP recomendado (orden de prioridad)

**Enfoque: solo Text-to-Video (sin Image-to-Video)**

1. **Auth + landing** – Sign up, login, pricing
2. **Text-to-Video básico** – Prompt → guion → imágenes → vídeo
3. **Voiceover** – ElevenLabs o OpenAI TTS
4. **Subtítulos** – Generación y edición simple
5. **Billing** – Stripe, planes, créditos
6. **Auto-post** – YouTube primero, luego TikTok

---

## 8. Diferenciación vs StoryShort

Para no ser una copia directa, podrías enfocarte en:

- **Precio**: planes más bajos o modelo freemium mejor
- **UX**: flujo más simple que Woxo/StoryShort
- **Nicho**: un vertical (ej. solo documentales, solo memes)
- **Calidad**: mejor consistencia o más opciones de edición
- **Integraciones**: Zapier, Buffer, etc.

**Nota MVP:** Supervideo será 100% Text-to-Video. No incluir Image-to-Video en el scope inicial.

---

## 9. Enlaces útiles

- [StoryShort.ai](https://storyshort.ai/)
- [Pricing](https://storyshort.ai/pricing)
- [AI Video Generator](https://storyshort.ai/tools/ai-video-generator)
- [Woxo.tech](https://woxo.tech/) – referencia comparativa
