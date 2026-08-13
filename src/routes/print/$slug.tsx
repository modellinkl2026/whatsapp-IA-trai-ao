import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { usePublicMenu } from "@/lib/hooks";
import { DAY_NAMES } from "@/lib/format";

export const Route = createFileRoute("/print/$slug")({
  component: PrintPage,
});

function PrintPage() {
  const { slug } = useParams({ from: "/print/$slug" });
  const { data, isLoading, isError } = usePublicMenu(slug);

  useEffect(() => {
    document.body.classList.add("print-qr");
    return () => document.body.classList.remove("print-qr");
  }, []);

  if (isLoading) return <div className="p-10 text-center text-sm text-muted-foreground">Carregando…</div>;
  if (isError || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-sm font-semibold text-red-500">Cardápio não encontrado</p>
        <Link to="/" className="text-sm font-bold text-primary underline">
          Voltar ao início
        </Link>
      </div>
    );
  }

  const { establishment: est, theme } = data;
  const url = `${window.location.origin}/${est.slug}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(url)}&margin=8`;

  const openDays = est.hours.filter((h) => !h.closed).length;

  return (
    <div className="min-h-screen bg-slate-100 p-4 print:bg-white print:p-0">
      <div className="no-print mb-4 flex items-center justify-between">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-full border bg-white px-4 py-2 text-xs font-bold hover:bg-slate-50">
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao painel
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground"
        >
          <Printer className="h-3.5 w-3.5" /> Imprimir
        </button>
      </div>

      <div className="print-area mx-auto max-w-sm rounded-3xl border border-slate-200 bg-white p-8 shadow-xl print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none">
        <div className="flex flex-col items-center text-center">
          {est.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={est.logo} alt={est.name} className="h-24 w-24 rounded-full object-cover" />
          ) : (
            <span className="flex h-24 w-24 items-center justify-center rounded-full text-5xl">🍔</span>
          )}
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight" style={{ color: theme.text }}>
            {est.name}
          </h1>
          {est.tagline && <p className="mt-1 text-sm text-slate-500">{est.tagline}</p>}
          <p className="mt-2 text-xs font-semibold text-slate-400">
            {est.address?.street && `${est.address.street}, ${est.address.number ?? ""} · ${est.address.neighborhood ?? ""}`}
          </p>
        </div>

        <div className="mx-auto mt-6 w-fit rounded-2xl border border-slate-200 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrUrl} alt={`QR Code de ${est.name}`} width={220} height={220} className="h-44 w-44" />
        </div>

        <div className="mt-5 text-center">
          <p className="text-sm font-bold" style={{ color: theme.primary }}>
            Escaneie e peça pelo celular
          </p>
          <p className="mt-0.5 break-all font-mono text-xs text-slate-400">{url}</p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 text-center text-xs">
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="font-bold text-slate-800">🕐 Horário</p>
            <p className="mt-0.5 text-slate-500">
              {openDays === 0 ? "Fechado" : est.hours.find((h) => !h.closed)?.open} – {est.hours.find((h) => !h.closed)?.close}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="font-bold text-slate-800">📅 Dias</p>
            <p className="mt-0.5 text-slate-500">
              {openDays === 0 ? "—" : est.hours.filter((h) => !h.closed).map((h) => DAY_NAMES[h.day].slice(0, 3)).join(" · ")}
            </p>
          </div>
          {est.whatsapp && (
            <div className="rounded-xl bg-slate-50 px-3 py-2.5">
              <p className="font-bold text-slate-800">💬 WhatsApp</p>
              <p className="mt-0.5 text-slate-500">{est.whatsapp}</p>
            </div>
          )}
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="font-bold text-slate-800">🚚 Entrega</p>
            <p className="mt-0.5 text-slate-500">{est.delivery.estimatedTime ?? "Consulte"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}