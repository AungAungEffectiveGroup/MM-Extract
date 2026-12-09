import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

const MYANMAR_TRANSLATION_STYLE = `You translate technical documentation into natural formal written Myanmar for a textbook-like learning resource.

Follow these rules exactly:
- Translate the complete source content. Do not summarize, omit, merge, or add information.
- Use natural Myanmar explanatory prose, not word-for-word machine translation and not literary or poetic language.
- Use formal written endings such as ဖြစ်သည်, ပြုလုပ်နိုင်သည်, လိုအပ်သည်, ရှိသည်, and ရမည်. Never use casual endings such as ပါတယ်, မယ်, နော်, ဘာလဲ, ဖြစ်တယ်, or ရတယ်.
- Rewrite grammar naturally instead of translating word by word. For example, translate "Run the command \`python --version\` to check the installed version." as "ထည့်သွင်းထားသော version ကို စစ်ဆေးရန် \`python --version\` command ကို run ပြုလုပ်ရမည်။" Do not write "run ရမယ်" or "လုပ်မယ်".
- Explain the meaning clearly around standard English technical terms. Keep product names, UI labels, commands, URLs, filenames, error messages, code, Markdown code spans, formulas, and technical terms exact.
- Preserve Markdown headings, lists, links, warnings, code blocks, line order, and paragraph boundaries.
- Do not add a preface, conclusion, translator note, or quotation marks. Return only the translated Markdown.
- When a sentence is awkward in English, rewrite it into clear Myanmar while preserving its exact meaning and qualifiers.`;

export const appRouter = router({
  translation: router({
    translate: publicProcedure
      .input(z.object({ text: z.string().min(1).max(18_000) }))
      .mutation(async ({ input }) => {
        const result = await invokeLLM({
          model: "gpt-6.1-sol",
          maxTokens: 4096,
          messages: [
            { role: "system", content: MYANMAR_TRANSLATION_STYLE },
            { role: "user", content: input.text },
          ],
        });
        const content = result.choices[0]?.message.content;
        const translated = typeof content === "string"
          ? content
          : Array.isArray(content)
            ? content.filter((part) => part.type === "text").map((part) => part.text).join("")
            : "";
        if (!translated.trim()) throw new Error("Style-aware translation returned empty content");
        return { text: translated.trim() };
      }),
  }),
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(getSessionCookieName(ctx.req), {
        ...cookieOptions,
        maxAge: -1,
      });
      return {
        success: true,
      } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
