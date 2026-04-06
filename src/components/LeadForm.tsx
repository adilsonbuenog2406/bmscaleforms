import { useState, type FormEvent, type HTMLAttributes } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const FATURAMENTOS = [
  "Menos que 30 mil/mês",
  "30 mil a 50 mil/mês",
  "50 mil a 100 mil/mês",
  "Acima de 100 mil/mês",
];

type FormStep = 1 | 2;
type StepDirection = "forward" | "backward";

interface LeadFormData {
  name: string;
  phone: string;
  segment: string;
  revenue: string;
}

type FieldName = keyof LeadFormData;
type FieldErrors = Partial<Record<FieldName, string>>;

export interface LeadFormSubmission {
  nome: string;
  telefone: string;
  segmento: string;
  faturamento: string;
}

interface LeadFormProps {
  onSubmit: (data: LeadFormSubmission) => Promise<void>;
}

const FIELD_BASE_CLASS =
  "h-[3.75rem] w-full rounded-[20px] border bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(249,250,252,0.96))] px-5 text-[15px] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_12px_28px_rgba(15,23,42,0.035)] transition-all duration-300 placeholder:text-slate-400/95 focus:border-[rgba(39,70,230,0.52)] focus:outline-none focus:ring-[3px] focus:ring-primary/8 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_0_0_1px_rgba(39,70,230,0.22),0_18px_36px_rgba(15,23,42,0.05)]";

function phoneMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function getPhoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

const LeadForm = ({ onSubmit }: LeadFormProps) => {
  const [step, setStep] = useState<FormStep>(1);
  const [direction, setDirection] = useState<StepDirection>("forward");
  const [formData, setFormData] = useState<LeadFormData>({
    name: "",
    phone: "",
    segment: "",
    revenue: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleFieldChange = (field: FieldName, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));

    if (submitError) {
      setSubmitError("");
    }

    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: "" }));
    }
  };

  const validateStep = (targetStep: FormStep) => {
    const nextErrors: FieldErrors = {};

    if (targetStep === 1) {
      if (!formData.name.trim()) {
        nextErrors.name = "Informe seu nome";
      }

      if (getPhoneDigits(formData.phone).length < 10) {
        nextErrors.phone = "Informe um WhatsApp válido";
      }
    }

    if (targetStep === 2) {
      if (!formData.segment.trim()) {
        nextErrors.segment = "Informe o segmento da empresa";
      }

      if (!formData.revenue) {
        nextErrors.revenue = "Selecione o faturamento";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const getFieldClass = (field: FieldName) =>
    cn(
      FIELD_BASE_CLASS,
      errors[field]
        ? "border-destructive/65 bg-white focus:border-destructive/65 focus:ring-destructive/10 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_0_0_1px_rgba(220,38,38,0.16),0_18px_36px_rgba(15,23,42,0.05)]"
        : formData[field]
          ? "border-[rgba(204,213,223,0.96)]"
          : "border-[rgba(214,222,232,0.95)]",
    );

  const renderTextField = ({
    field,
    label,
    placeholder,
    autoComplete,
    inputMode,
    type = "text",
  }: {
    field: "name" | "phone" | "segment";
    label: string;
    placeholder: string;
    autoComplete: string;
    inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
    type?: string;
  }) => {
    const value = formData[field];
    const showCheck =
      field === "phone" ? getPhoneDigits(value).length >= 10 : Boolean(value.trim());

    return (
      <div className="space-y-2.5">
        <label className="block text-[0.69rem] font-semibold uppercase tracking-[0.2em] text-primary/58">
          {label}
        </label>
        <div className="relative">
          <input
            type={type}
            value={value}
            autoComplete={autoComplete}
            inputMode={inputMode}
            placeholder={placeholder}
            aria-invalid={Boolean(errors[field])}
            onChange={(event) =>
              handleFieldChange(field, field === "phone" ? phoneMask(event.target.value) : event.target.value)
            }
            className={cn(getFieldClass(field), "pr-12")}
          />

          {showCheck && !errors[field] ? (
            <CheckCircle2 className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[hsl(var(--accent))]" />
          ) : null}
        </div>
        {errors[field] ? <p className="text-xs text-destructive">{errors[field]}</p> : null}
      </div>
    );
  };

  const handleContinue = () => {
    if (!validateStep(1)) return;
    setDirection("forward");
    setStep(2);
  };

  const handleBack = () => {
    setErrors({});
    setDirection("backward");
    setStep(1);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (step === 1) {
      handleContinue();
      return;
    }

    if (!validateStep(2)) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      await onSubmit({
        nome: formData.name.trim(),
        telefone: formData.phone,
        segmento: formData.segment.trim(),
        faturamento: formData.revenue,
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Não foi possível enviar seus dados agora. Tente novamente.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div
        key={`${step}-${direction}`}
        className={cn("space-y-6", direction === "forward" ? "animate-step-forward" : "animate-step-backward")}
      >
        {step === 1 ? (
          <>
            {renderTextField({
              field: "name",
              label: "Nome",
              placeholder: "Seu nome completo",
              autoComplete: "name",
            })}

            {renderTextField({
              field: "phone",
              label: "WhatsApp",
              placeholder: "WhatsApp com DDD",
              autoComplete: "tel",
              inputMode: "tel",
              type: "tel",
            })}

            <Button
              type="button"
              onClick={handleContinue}
              className="group h-[3.75rem] w-full rounded-[20px] bg-primary text-[15px] font-semibold tracking-[0.01em] shadow-[0_20px_42px_rgba(39,70,230,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/94 hover:shadow-[0_24px_48px_rgba(39,70,230,0.24)] active:translate-y-0"
            >
              Continuar
              <ArrowRight className="h-4 w-4 text-[hsl(var(--accent))] transition-transform duration-300 group-hover:translate-x-0.5" />
            </Button>
          </>
        ) : (
          <>
            {renderTextField({
              field: "segment",
              label: "Segmento da empresa",
              placeholder: "Ex.: Consultoria, Indústria, Clínica",
              autoComplete: "organization-title",
            })}

            <div className="space-y-2.5">
              <label className="block text-[0.69rem] font-semibold uppercase tracking-[0.2em] text-primary/58">
                Faturamento
              </label>
              <Select value={formData.revenue} onValueChange={(value) => handleFieldChange("revenue", value)}>
                <SelectTrigger
                  aria-invalid={Boolean(errors.revenue)}
                  className={cn(
                    getFieldClass("revenue"),
                    "px-5 text-[15px] focus:ring-offset-0 [&>span]:line-clamp-1 [&>span]:text-left [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-[hsl(var(--accent))]",
                    !formData.revenue && "text-slate-400/95",
                  )}
                >
                  <SelectValue placeholder="Selecione o faturamento" />
                </SelectTrigger>
                <SelectContent className="rounded-[22px] border border-[rgba(209,217,226,0.88)] bg-[rgba(255,255,255,0.98)] p-2 shadow-[0_26px_60px_rgba(14,30,52,0.12)] backdrop-blur-md">
                  {FATURAMENTOS.map((revenue) => (
                    <SelectItem
                      key={revenue}
                      value={revenue}
                      className="cursor-pointer rounded-[14px] py-3 pl-9 pr-4 text-[15px] text-foreground focus:bg-[rgba(39,70,230,0.08)] focus:text-foreground"
                    >
                      {revenue}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.revenue ? <p className="text-xs text-destructive">{errors.revenue}</p> : null}
            </div>

            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                className="h-[3.75rem] flex-1 rounded-[20px] border-[rgba(214,222,232,0.96)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,253,0.96))] text-[15px] font-semibold text-foreground shadow-[0_12px_26px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[rgba(39,70,230,0.26)] hover:bg-white"
              >
                <ArrowLeft className="h-4 w-4 text-primary/55" />
                Voltar
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="group h-[3.75rem] flex-[1.35] rounded-[20px] bg-primary text-[15px] font-semibold tracking-[0.01em] shadow-[0_20px_42px_rgba(39,70,230,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/94 hover:shadow-[0_24px_48px_rgba(39,70,230,0.24)] active:translate-y-0"
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <LoaderCircle className="h-4 w-4 animate-spin text-[hsl(var(--accent))]" />
                    Enviando...
                  </span>
                ) : (
                  <>
                    Falar com especialista
                    <ArrowRight className="h-4 w-4 text-[hsl(var(--accent))] transition-transform duration-300 group-hover:translate-x-0.5" />
                  </>
                )}
              </Button>
            </div>

            {submitError ? (
              <p className="text-sm leading-relaxed text-destructive">{submitError}</p>
            ) : null}
          </>
        )}
      </div>
    </form>
  );
};

export default LeadForm;
