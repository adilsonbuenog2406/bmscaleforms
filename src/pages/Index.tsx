import { useEffect, useState } from "react";

import logo from "@/assets/buenologo1.png";
import ConfirmationState from "@/components/ConfirmationState";
import LeadForm, { type LeadFormSubmission } from "@/components/LeadForm";
import { createLead } from "@/lib/api";

const PAGE_TITLE = "Bueno & Maestri — Soluções Empresariais";
const PAGE_DESCRIPTION =
  "Conecte-se com os especialistas da Bueno & Maestri e descubra como potencializar os resultados da sua empresa com estrutura, estratégia e crescimento previsível.";

// Configuração do WhatsApp: altere aqui.
const WHATSAPP_NUMBER = "5544998700933";
const DIRECT_SPECIALIST_URL =
  "https://wa.me/5544998700933?text=Ol%C3%A1,%20acabei%20de%20preencher%20o%20formul%C3%A1rio%20e%20gostaria%20de%20seguir%20com%20o%20atendimento.";

function buildWhatsAppUrl(data: LeadFormSubmission) {
  const message = `Olá, quero falar com um especialista da Bueno Maestri.

Nome: ${data.nome}
Telefone: ${data.telefone}
Segmento: ${data.segmento}
Faturamento: ${data.faturamento}

Quero entender como potencializar os resultados da minha empresa.`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const Index = () => {
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    document.title = PAGE_TITLE;

    let metaDescription = document.querySelector('meta[name="description"]');

    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }

    metaDescription.setAttribute("content", PAGE_DESCRIPTION);
  }, []);

  const handleSubmit = async (data: LeadFormSubmission) => {
    const generatedWhatsappUrl = buildWhatsAppUrl(data);

    await createLead({
      ...data,
      whatsappUrl: generatedWhatsappUrl,
      specialistUrl: DIRECT_SPECIALIST_URL,
      sourcePage: window.location.pathname,
    });

    setWhatsappUrl(generatedWhatsappUrl);
  };

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.98),rgba(246,248,251,0.98)_34%,rgba(238,243,248,1)_100%)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.94),rgba(255,255,255,0)_72%)]" />
      <div className="pointer-events-none absolute left-[-6rem] top-[18%] h-[18rem] w-[18rem] rounded-full bg-[rgba(39,70,230,0.07)] blur-3xl md:h-[22rem] md:w-[22rem]" />
      <div className="pointer-events-none absolute right-[-7rem] top-[10%] h-[20rem] w-[20rem] rounded-full bg-[rgba(39,70,230,0.09)] blur-3xl md:h-[24rem] md:w-[24rem]" />
      <div className="pointer-events-none absolute bottom-[-8rem] left-1/2 h-[20rem] w-[30rem] -translate-x-1/2 rounded-full bg-[rgba(39,70,230,0.12)] blur-3xl" />

      <main className="mx-auto flex min-h-screen w-full max-w-[78rem] items-center justify-center px-4 py-6 sm:px-6 md:py-10">
        <div className="relative w-full max-w-[48rem]">
          <div className="relative z-10">
            <div className="relative flex justify-center pb-3 md:pb-4">
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-[18rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(39,70,230,0.14),rgba(39,70,230,0.04)_56%,rgba(255,255,255,0)_74%)] blur-3xl md:h-24 md:w-[22rem]" />
              <img
                src={logo}
                alt="Bueno Maestri"
                className="relative h-[4.6rem] w-auto object-contain drop-shadow-[0_16px_30px_rgba(39,70,230,0.1)] md:h-[5.4rem]"
              />
            </div>

            <section className="animate-card-entrance relative overflow-hidden rounded-[32px] border border-[rgba(205,214,223,0.82)] bg-[linear-gradient(180deg,rgba(255,255,255,0.99)_0%,rgba(250,251,253,0.97)_58%,rgba(247,249,252,0.98)_100%)] px-5 py-6 shadow-[0_34px_84px_rgba(14,30,52,0.08),0_10px_30px_rgba(14,30,52,0.04)] transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[0_38px_92px_rgba(14,30,52,0.1),0_12px_34px_rgba(14,30,52,0.05)] sm:px-8 sm:py-8 md:px-12 md:py-11">
              <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(39,70,230,0.36)] to-transparent" />
              <div className="pointer-events-none absolute inset-y-8 left-0 w-px bg-gradient-to-b from-transparent via-white to-transparent opacity-70" />
              <div className="pointer-events-none absolute inset-y-8 right-0 w-px bg-gradient-to-b from-transparent via-white to-transparent opacity-70" />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.46),rgba(255,255,255,0)_42%)]" />

              <div className="relative">
                {!whatsappUrl ? (
                  <>
                    <header className="mx-auto max-w-[35rem] text-center">
                      <h1 className="mx-auto max-w-[32rem] bg-[linear-gradient(135deg,#000000_0%,#2746E6_38%,#213ABF_68%,#162780_100%)] bg-clip-text text-[2.05rem] font-semibold leading-[1.08] tracking-[-0.035em] text-transparent sm:text-[2.45rem] md:text-[2.9rem]">
                        <span className="block">Dar o próximo passo</span>
                        <span className="mt-1 block">
                          leva menos de um minuto
                        </span>
                      </h1>

                      <p className="mx-auto mt-4 max-w-[31rem] text-[0.99rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
                        Conecte-se com um especialista e descubra a estrutura ideal para o seu negócio.
                      </p>

                    </header>

                    <div className="mt-5 md:mt-6">
                      <LeadForm onSubmit={handleSubmit} />
                    </div>
                  </>
                ) : (
                  <ConfirmationState
                    whatsappUrl={whatsappUrl}
                    specialistUrl={DIRECT_SPECIALIST_URL}
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
