import PublicNav from "@/components/organisms/PublicNav/PublicNav";
import PublicHero from "@/components/organisms/PublicHero/PublicHero";
import PlatformStatement from "@/components/organisms/PlatformStatement/PlatformStatement";
import PanelShowcase from "@/components/organisms/PanelShowcase/PanelShowcase";
import ImpactCards from "@/components/organisms/ImpactCards/ImpactCards";
import PublicFooter from "@/components/organisms/PublicFooter/PublicFooter";
import { getPublicPlatform } from "@/lib/api/resources/platform-landing";

/**
 * Landing INSTITUCIONAL da Eterniza — vende o software para prefeituras.
 * Sem busca de cidadão (isso vive na landing pública do tenant). Marca
 * Eterniza, sempre navy.
 *
 * Banner, foto do rodapé, frases do título e contatos vêm de /admin → Página
 * inicial (GET /public/platform). Campo vazio — ou API fora do ar — usa o
 * conteúdo padrão: a landing nunca quebra por falta de configuração.
 *
 * Reutilizável entre a rota canônica (/plataforma) e o fallback da raiz `/`
 * (apex/sem subdomínio).
 */
const DEFAULT_EMAIL = "contato@eternizagestao.com.br";

async function loadContent() {
  try {
    return (await getPublicPlatform()) || {};
  } catch {
    return {};
  }
}

// "Agendar demonstração": WhatsApp quando cadastrado; senão, e-mail.
function demoHref(contact) {
  let digits = String(contact?.whatsapp || "").replace(/\D/g, "");
  if (digits) {
    if (digits.length <= 11) digits = `55${digits}`;
    const text = encodeURIComponent("Olá! Gostaria de agendar uma demonstração do Eterniza Gestão.");
    return `https://wa.me/${digits}?text=${text}`;
  }
  const email = contact?.email || DEFAULT_EMAIL;
  return `mailto:${email}?subject=Demonstração%20Eterniza%20Gestão`;
}

export default async function PlatformLanding() {
  const content = await loadContent();
  const contact = content.contact || {};
  const demo = demoHref(contact);

  return (
    <>
      <PublicNav />
      <main>
        <PublicHero
          variant="sales"
          imageUrl={content.heroImageUrl || null}
          phrases={content.phrases}
          demoHref={demo}
        />
        <PlatformStatement />
        <PanelShowcase />
        <ImpactCards />
      </main>
      <PublicFooter
        imageUrl={content.footerImageUrl || content.heroImageUrl || null}
        heading={content.footerHeading || undefined}
        contact={contact}
        demoHref={demo}
      />
    </>
  );
}
