import { api } from "@/lib/api/client";

/**
 * Conteúdo da landing INSTITUCIONAL (eternizagestao.com.br), editado pelo
 * super_admin em /admin → Página inicial.
 *
 *   GET   /public/platform              → leitura pública (SSR da landing)
 *   GET   /platform/landing             → formulário do /admin (+ caminhos crus)
 *   PATCH /platform/landing             → grava
 *   POST  /platform/landing/image/:kind → upload da imagem (hero | footer)
 *
 * Forma: { heroImageUrl, footerImageUrl, phrases: [string], footerHeading,
 *          contact: { email, whatsapp, phone, social: { instagram, ... } } }
 */

export const getPublicPlatform = (opts = {}) =>
  api.get("/public/platform", { auth: false, cache: "no-store", ...opts });

export const getPlatformLanding = (opts = {}) => api.get("/platform/landing", opts);

export const updatePlatformLanding = (data) => api.patch("/platform/landing", data);

export function uploadPlatformLandingImage(kind, file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo selecionado."));
    reader.onload = async () => {
      try {
        const result = String(reader.result || "");
        const contentBase64 = result.includes(",") ? result.slice(result.indexOf(",") + 1) : result;
        resolve(
          await api.post(`/platform/landing/image/${kind}`, {
            contentBase64,
            fileName: file.name,
            mimeType: file.type,
          })
        );
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsDataURL(file);
  });
}
