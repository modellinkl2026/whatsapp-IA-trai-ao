import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Loader2, Printer, QrCode as QrIcon, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useEstablishment } from "@/lib/hooks";

export const Route = createFileRoute("/dashboard/qr")({
  component: QrPage,
});

function QrPage() {
  const { estId } = useCurrentEstablishment();
  const { data: est } = useEstablishment(estId);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!estId || !est) return <div className="skeleton h-40 w-full rounded-2xl" />;

  const url = `${window.location.origin}/${est.slug}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(url)}&margin=8&bgcolor=${(est.logo ? "ffffff" : "ffffff")}`;

  const download = async () => {
    setDownloading(true);
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `qr-${est.slug}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      toast.error("Falha ao baixar o QR Code");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <QrIcon className="h-6 w-6 text-primary" /> QR Code
        </h1>
        <p className="text-sm text-muted-foreground">Imprima e coloque na mesa ou no balcão — o cliente escaneia e pede na hora</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-6 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Seu QR Code exclusivo</p>
          <div className="mx-auto mt-4 w-fit rounded-2xl border-8 border-white bg-white shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt={`QR Code de ${est.name}`} width={256} height={256} className="h-56 w-56" />
          </div>
          <div className="mt-4 flex flex-col items-center gap-2">
            <p className="text-sm font-bold">{est.name}</p>
            <button
              onClick={() => {
                void navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold hover:bg-accent"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />} {url}
            </button>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => void download()}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
            >
              {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Baixar QR Code
            </button>
            <Link
              to={`/print/${est.slug}`}
              target="_blank"
              className="inline-flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold hover:bg-accent"
            >
              <Printer className="h-4 w-4" /> Página de impressão
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold">Como usar</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Baixe o QR Code acima (PNG).</li>
              <li>Imprima em tamanho de mesa ou cardápio físico.</li>
              <li>Cole na mesa, no balcão ou no delivery (dentro do pacote).</li>
              <li>O cliente escaneia e acessa seu cardápio direto no celular.</li>
            </ol>
          </div>
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold">Dicas</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Mantenha o QR Code em local de fácil acesso e boa iluminação.</li>
              <li>• Se você mudar seu link, baixe um novo QR Code (este se atualiza sozinho).</li>
              <li>• Use a página de impressão para gerar um material bonito com logo e nome.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 text-sm">
            <p className="font-bold text-primary">O QR Code aponta para</p>
            <p className="mt-1 break-all font-mono text-xs">{url}</p>
          </div>
        </div>
      </div>
    </div>
  );
}