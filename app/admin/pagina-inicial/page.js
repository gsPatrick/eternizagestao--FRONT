"use client";

/**
 * /admin → Página inicial — conteúdo da landing INSTITUCIONAL
 * (eternizagestao.com.br): banner do topo, foto do rodapé, frases do título,
 * título do rodapé e canais de contato (WhatsApp, e-mail, redes sociais).
 *
 * Exclusivo do super_admin (AdminShell + API). Campo vazio = o site usa o
 * conteúdo padrão; nada quebra se nada for preenchido.
 */
import { useEffect, useState } from "react";
import styles from "./page.module.css";

import Button from "@/components/atoms/Button/Button";
import Input from "@/components/atoms/Input/Input";
import Textarea from "@/components/atoms/Textarea/Textarea";
import Skeleton from "@/components/atoms/Skeleton/Skeleton";
import SocialIcon, { SOCIAL_LABELS } from "@/components/atoms/SocialIcon/SocialIcon";
import FormField from "@/components/molecules/FormField/FormField";
import Alert from "@/components/molecules/Alert/Alert";
import ErrorState from "@/components/molecules/ErrorState/ErrorState";
import LogoUpload from "@/components/molecules/LogoUpload/LogoUpload";
import { DEFAULT_PHRASES } from "@/components/organisms/PublicHero/PublicHero";
import { DEFAULT_SALES_HEADING } from "@/components/organisms/PublicFooter/PublicFooter";
import { SOCIAL_KEYS } from "@/lib/api/resources/tenant";
import { getPlatformLanding, updatePlatformLanding } from "@/lib/api/resources/platform-landing";

const MAX_PHRASES = 5;

const SOCIAL_PLACEHOLDERS = {
  instagram: "@eternizagestao ou link do perfil",
  facebook: "facebook.com/eternizagestao",
  youtube: "@canal ou link do canal",
  tiktok: "@eternizagestao",
  x: "@eternizagestao",
  linkedin: "link da página da empresa",
  site: "www.seusite.com.br",
};

// Resposta da API → estado do formulário. Sem frases/título salvos, o form já
// abre com os textos que estão no ar hoje (o padrão), prontos para editar.
function toForm(d = {}) {
  return {
    heroImageUrl: d.heroImageUrl || "",
    heroImageUrlRaw: d.heroImageUrlRaw || "",
    footerImageUrl: d.footerImageUrl || "",
    footerImageUrlRaw: d.footerImageUrlRaw || "",
    phrases: d.phrases?.length ? d.phrases : [...DEFAULT_PHRASES],
    footerHeading: d.footerHeading || DEFAULT_SALES_HEADING,
    email: d.contact?.email || "",
    whatsapp: d.contact?.whatsapp || "",
    social: { ...(d.contact?.social || {}) },
  };
}

function toPayload(f) {
  return {
    heroImageUrl: f.heroImageUrlRaw,
    footerImageUrl: f.footerImageUrlRaw,
    phrases: f.phrases.map((p) => p.trim()).filter(Boolean),
    footerHeading: f.footerHeading.trim() === DEFAULT_SALES_HEADING ? "" : f.footerHeading,
    contact: { email: f.email, whatsapp: f.whatsapp, social: f.social },
  };
}

export default function PaginaInicialPage() {
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { tone, message }

  async function load() {
    setLoadError(null);
    try {
      setForm(toForm(await getPlatformLanding()));
    } catch (err) {
      setLoadError(err);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function patch(next) {
    setForm((f) => ({ ...f, ...next }));
    setNotice(null);
  }

  function setPhrase(i, value) {
    patch({ phrases: form.phrases.map((p, j) => (j === i ? value : p)) });
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      setForm(toForm(await updatePlatformLanding(toPayload(form))));
      setNotice({ tone: "success", message: "Página inicial atualizada. Já está no ar." });
    } catch (err) {
      setNotice({ tone: "danger", message: err?.message || "Não foi possível salvar. Tente novamente." });
    } finally {
      setSaving(false);
    }
  }

  const trackUpload = (on) => setUploading((n) => n + (on ? 1 : -1));

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <div>
          <span className={styles.eyebrow}>Console da plataforma</span>
          <h1 className={styles.title}>Página inicial</h1>
          <p className={styles.subtitle}>
            O que aparece em eternizagestao.com.br, a página que apresenta o sistema.
          </p>
        </div>
        <a className={styles.viewSite} href="/" target="_blank" rel="noopener noreferrer">
          Ver o site
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </header>

      {loadError ? (
        <ErrorState message={loadError.message} onRetry={load} />
      ) : !form ? (
        <div className={styles.grid}>
          <Skeleton variant="block" height={260} />
          <Skeleton variant="block" height={200} />
        </div>
      ) : (
        <form className={styles.grid} onSubmit={save}>
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Imagens</h2>
              <p className={styles.cardHint}>Sem imagem enviada, o site usa a arte padrão.</p>
            </div>
            <div className={styles.cardBody}>
              <FormField label="Banner do topo" hint="Foto grande que abre a página. Prefira uma imagem horizontal (ex.: 1920×1080).">
                <LogoUpload
                  kind="platformHero"
                  value={form.heroImageUrl}
                  onChange={(url, raw) => patch({ heroImageUrl: url, heroImageUrlRaw: raw })}
                  onUploading={trackUpload}
                />
              </FormField>
              <FormField label="Imagem do rodapé" hint="Aparece no fim da página. Sem ela, repete o banner do topo.">
                <LogoUpload
                  kind="platformFooter"
                  value={form.footerImageUrl}
                  onChange={(url, raw) => patch({ footerImageUrl: url, footerImageUrlRaw: raw })}
                  onUploading={trackUpload}
                />
              </FormField>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Título do topo</h2>
              <p className={styles.cardHint}>
                As frases se revezam com efeito de digitação. Aperte Enter para quebrar a linha (até 2 linhas).
              </p>
            </div>
            <div className={styles.cardBody}>
              {form.phrases.map((phrase, i) => (
                <div key={i} className={styles.phraseRow}>
                  <Textarea
                    rows={2}
                    maxLength={90}
                    value={phrase}
                    onChange={(e) => setPhrase(i, e.target.value)}
                    aria-label={`Frase ${i + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => patch({ phrases: form.phrases.filter((_, j) => j !== i) })}
                    disabled={form.phrases.length <= 1}
                    aria-label={`Remover frase ${i + 1}`}
                  >
                    Remover
                  </Button>
                </div>
              ))}
              {form.phrases.length < MAX_PHRASES && (
                <div>
                  <Button variant="secondary" size="sm" onClick={() => patch({ phrases: [...form.phrases, ""] })}>
                    Adicionar frase
                  </Button>
                </div>
              )}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Rodapé</h2>
            </div>
            <div className={styles.cardBody}>
              <FormField label="Título do rodapé" htmlFor="landing-footer-heading">
                <Input
                  id="landing-footer-heading"
                  maxLength={140}
                  value={form.footerHeading}
                  onChange={(e) => patch({ footerHeading: e.target.value })}
                />
              </FormField>
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h2 className={styles.cardTitle}>Contato e redes sociais</h2>
              <p className={styles.cardHint}>Só aparece no site o que estiver preenchido.</p>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.grid2}>
                <FormField
                  label="WhatsApp"
                  htmlFor="landing-whatsapp"
                  hint={'Com ele, o botão "Agendar demonstração" abre uma conversa no WhatsApp.'}
                >
                  <Input
                    id="landing-whatsapp"
                    inputMode="tel"
                    placeholder="(75) 99999-9999"
                    value={form.whatsapp}
                    onChange={(e) => patch({ whatsapp: e.target.value })}
                  />
                </FormField>
                <FormField label="E-mail de contato" htmlFor="landing-email" hint="Vazio = contato@eternizagestao.com.br">
                  <Input
                    id="landing-email"
                    type="email"
                    placeholder="contato@eternizagestao.com.br"
                    value={form.email}
                    onChange={(e) => patch({ email: e.target.value })}
                  />
                </FormField>
              </div>
              <div className={styles.grid2}>
                {SOCIAL_KEYS.map((key) => (
                  <FormField
                    key={key}
                    htmlFor={`landing-social-${key}`}
                    label={
                      <span className={styles.socialLabel}>
                        <SocialIcon name={key} size={14} />
                        {SOCIAL_LABELS[key]}
                      </span>
                    }
                  >
                    <Input
                      id={`landing-social-${key}`}
                      placeholder={SOCIAL_PLACEHOLDERS[key]}
                      value={form.social[key] || ""}
                      onChange={(e) => patch({ social: { ...form.social, [key]: e.target.value } })}
                    />
                  </FormField>
                ))}
              </div>
            </div>
          </section>

          <div className={styles.saveBar}>
            {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : <span />}
            <Button type="submit" loading={saving} disabled={uploading > 0}>
              {uploading > 0 ? "Enviando imagem…" : "Salvar"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
