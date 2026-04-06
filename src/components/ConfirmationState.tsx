import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { CheckCheck, MessageCircleMore } from "lucide-react";

import { Button } from "@/components/ui/button";
import { trackMetaLeadAndNavigate } from "@/lib/meta-pixel";

interface ConfirmationStateProps {
  whatsappUrl: string;
  specialistUrl: string;
}

const REDIRECT_DELAY = 5;

const ConfirmationState = ({ whatsappUrl, specialistUrl }: ConfirmationStateProps) => {
  const [countdown, setCountdown] = useState(REDIRECT_DELAY);
  const hasRedirected = useRef(false);

  const handleLeadRedirect = (url: string, event?: MouseEvent<HTMLAnchorElement>) => {
    event?.preventDefault();

    if (hasRedirected.current) {
      return;
    }

    hasRedirected.current = true;
    trackMetaLeadAndNavigate(url);
  };

  useEffect(() => {
    if (countdown === 0) {
      if (!hasRedirected.current) {
        hasRedirected.current = true;
        trackMetaLeadAndNavigate(whatsappUrl);
      }

      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown, whatsappUrl]);

  const progress = `${(countdown / REDIRECT_DELAY) * 100}%`;

  return (
    <div className="flex flex-col items-center px-1 py-2 text-center md:px-4 md:py-4">
      <div className="inline-flex items-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[hsl(var(--accent))]">
        <span className="h-px w-7 bg-gradient-to-r from-transparent to-[rgba(39,70,230,0.9)]" />
        Solicitação recebida
        <span className="h-px w-7 bg-gradient-to-l from-transparent to-[rgba(39,70,230,0.9)]" />
      </div>

      <div className="mt-6 flex h-20 w-20 items-center justify-center rounded-full border border-[rgba(39,70,230,0.14)] bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.98),rgba(243,246,250,0.95))] shadow-[0_24px_50px_rgba(14,30,52,0.08)]">
        <CheckCheck className="h-9 w-9 text-success" />
      </div>

      <h2 className="mt-6 max-w-[34rem] text-[1.95rem] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground md:text-[2.45rem]">
        Perfeito. Seu atendimento consultivo já está sendo encaminhado.
      </h2>

      <p className="mt-4 max-w-[30rem] text-sm leading-relaxed text-muted-foreground md:text-base">
        Em instantes vamos abrir a conversa com um especialista da Bueno Maestri no WhatsApp.
      </p>

      <div className="relative mt-8 w-full max-w-[31rem] overflow-hidden rounded-[24px] border border-[rgba(209,217,226,0.82)] bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(249,250,252,0.96))] p-4 text-left shadow-[0_22px_52px_rgba(14,30,52,0.07)] md:p-5">
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(39,70,230,0.38)] to-transparent" />

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[0.69rem] font-semibold uppercase tracking-[0.22em] text-primary/52">
              Redirecionamento
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Tempo restante para abrir o WhatsApp</p>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(39,70,230,0.16)] bg-white text-[1.6rem] font-semibold text-foreground shadow-[0_12px_26px_rgba(15,23,42,0.05)]">
            {countdown}
          </div>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-primary/8">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,rgba(31,141,87,0.96),rgba(67,187,118,0.76))] transition-all duration-1000 ease-linear"
            style={{ width: progress }}
          />
        </div>
      </div>

      <Button
        asChild
        className="animate-whatsapp-cta mt-8 h-[3.75rem] w-full rounded-[20px] bg-success text-[15px] font-semibold text-success-foreground shadow-[0_18px_38px_rgba(31,141,87,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-success/95 active:translate-y-0"
      >
        <a
          href={whatsappUrl}
          onClick={(event) => handleLeadRedirect(whatsappUrl, event)}
        >
          <MessageCircleMore className="h-4 w-4" />
          Continuar para o WhatsApp
        </a>
      </Button>

      <p className="mt-4 max-w-[28rem] text-xs leading-relaxed text-muted-foreground">
        Se preferir, você pode continuar imediatamente pelo botão acima.
      </p>

      <a
        href={specialistUrl}
        onClick={(event) => handleLeadRedirect(specialistUrl, event)}
        className="mt-3 text-sm font-semibold text-primary/76 underline decoration-primary/20 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary/40"
      >
        Falar com o especialista
      </a>
    </div>
  );
};

export default ConfirmationState;
