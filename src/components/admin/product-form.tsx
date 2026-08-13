import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, Loader2, X, Flame } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import { useCreateProduct, useUpdateProduct } from "@/lib/hooks";
import type { Category, OptionItem, Product, VariantGroup } from "@/lib/types";
import { uid } from "@/lib/format";

export function ProductModal({
  open,
  onClose,
  establishmentId,
  categories,
  product,
  categoryId,
}: {
  open: boolean;
  onClose: () => void;
  establishmentId: string;
  categories: Category[];
  product?: Product | null;
  categoryId?: string;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [promoPrice, setPromoPrice] = useState(product?.promo_price != null ? String(product.promo_price) : "");
  const [image, setImage] = useState<string | null>(product?.image ?? null);
  const [category, setCategory] = useState(product?.category_id ?? categoryId ?? "");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [tags, setTags] = useState<string[]>(product?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [variants, setVariants] = useState<VariantGroup[]>(product?.variants ?? []);
  const [expandedVariant, setExpandedVariant] = useState<string | null>(null);

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const saving = createMutation.isPending || updateMutation.isPending;

  if (!open) return null;

  const addVariant = () => {
    const v: VariantGroup = { id: uid(), name: "", min: 0, max: 1, items: [] };
    setVariants([...variants, v]);
    setExpandedVariant(v.id);
  };

  const updateVariant = (id: string, patch: Partial<VariantGroup>) => {
    setVariants(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const removeVariant = (id: string) => {
    setVariants(variants.filter((v) => v.id !== id));
  };

  const addOption = (variantId: string) => {
    const v = variants.find((x) => x.id === variantId);
    if (!v) return;
    updateVariant(variantId, { items: [...v.items, { id: uid(), name: "", price: 0 }] });
  };

  const updateOption = (variantId: string, itemId: string, patch: Partial<OptionItem>) => {
    const v = variants.find((x) => x.id === variantId);
    if (!v) return;
    updateVariant(variantId, { items: v.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) });
  };

  const removeOption = (variantId: string, itemId: string) => {
    const v = variants.find((x) => x.id === variantId);
    if (!v) return;
    updateVariant(variantId, { items: v.items.filter((i) => i.id !== itemId) });
  };

  const save = async () => {
    if (!name.trim()) return toast.error("Informe o nome do produto");
    if (!category) return toast.error("Escolha uma categoria");
    const priceNum = Number(price.replace(",", "."));
    if (!priceNum || priceNum <= 0) return toast.error("Informe um preço válido");

    const invalidVariant = variants.find((v) => v.max > 0 && v.items.length < v.max);
    if (invalidVariant) return toast.error(`A variação "${invalidVariant.name || "sem nome"}" precisa de pelo menos ${invalidVariant.max} item(ns)`);

    const payload = {
      name: name.trim(),
      description,
      price: priceNum,
      promo_price: promoPrice ? Number(promoPrice.replace(",", ".")) : null,
      image,
      category_id: category,
      featured,
      active,
      tags,
      variants: variants.map((v) => ({
        ...v,
        name: v.name.trim() || "Opção",
        items: v.items.map((i) => ({ ...i, name: i.name.trim(), price: Number(i.price) || 0 })),
      })),
    };

    try {
      if (product) {
        await updateMutation.mutateAsync({ id: product.id, establishmentId, ...payload });
        toast.success("Produto atualizado!");
      } else {
        await createMutation.mutateAsync({ establishmentId, ...payload });
        toast.success("Produto criado!");
      }
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao salvar");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-card shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-card px-5 py-4">
          <h2 className="text-lg font-extrabold">{product ? "Editar produto" : "Novo produto"}</h2>
          <button onClick={onClose} aria-label="Fechar" className="rounded-full p-2 hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
            <ImageUpload value={image} onChange={setImage} label="Foto do produto" />
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Nome *</label>
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: X-Bacon"
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Descrição</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Hambúrguer artesanal com bacon, queijo e molho especial"
                  rows={2}
                  className="w-full resize-none rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Preço (R$) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="29,90"
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                <Flame className="h-4 w-4 text-orange-500" /> Preço promocional
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={promoPrice}
                onChange={(e) => setPromoPrice(e.target.value)}
                placeholder="Opcional"
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Categoria *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
              >
                <option value="" disabled>
                  Selecione
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Tags (separadas por vírgula)</label>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-input bg-background px-3 py-2">
                {tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {t}
                    <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} aria-label={`Remover ${t}`}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && tagInput.trim()) {
                      e.preventDefault();
                      setTags([...tags, tagInput.trim()]);
                      setTagInput("");
                    }
                  }}
                  placeholder={tags.length ? "" : "Ex: mais pedido, novidade"}
                  className="min-w-24 flex-1 bg-transparent text-sm outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-[var(--color-primary)]" />
              Produto ativo
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-[var(--color-primary)]" />
              Destacar no cardápio
            </label>
          </div>

          {/* Variações */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Variações e adicionais</h3>
                <p className="text-xs text-muted-foreground">
                  Ex: tamanho (escolha 1), sabor (escolha até 2), adicionais (opcional)
                </p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary/15"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar
              </button>
            </div>

            {variants.length === 0 && (
              <p className="rounded-xl border border-dashed px-4 py-6 text-center text-xs text-muted-foreground">
                Sem variações. O cliente escolherá apenas a quantidade.
              </p>
            )}

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div key={v.id} className="rounded-xl border bg-muted/30 p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{idx + 1}</span>
                    <input
                      value={v.name}
                      onChange={(e) => updateVariant(v.id, { name: e.target.value })}
                      placeholder="Nome do grupo (ex: Tamanho)"
                      className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm font-semibold outline-none focus:border-ring"
                    />
                    <button type="button" onClick={() => setExpandedVariant(expandedVariant === v.id ? null : v.id)} aria-label="Expandir">
                      {expandedVariant === v.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    <button type="button" onClick={() => removeVariant(v.id)} aria-label="Remover grupo" className="text-red-500 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                    <label className="text-muted-foreground">
                      Mínimo
                      <input
                        type="number"
                        min="0"
                        value={v.min}
                        onChange={(e) => updateVariant(v.id, { min: Math.max(0, Number(e.target.value)) })}
                        className="mt-1 w-full rounded-lg border border-input bg-background px-2 py-1.5 outline-none focus:border-ring"
                      />
                    </label>
                    <label className="text-muted-foreground">
                      Máximo
                      <input
                        type="number"
                        min="0"
                        value={v.max}
                        onChange={(e) => updateVariant(v.id, { max: Math.max(0, Number(e.target.value)) })}
                        className="mt-1 w-full rounded-lg border border-input bg-background px-2 py-1.5 outline-none focus:border-ring"
                      />
                    </label>
                    <div className="flex items-end pb-1 text-[11px] text-muted-foreground">
                      {v.min === 0 && v.max === 0 ? "Opcional" : v.min === v.max ? `Escolha ${v.min}` : `Escolha ${v.min} a ${v.max}`}
                    </div>
                  </div>

                  {expandedVariant === v.id && (
                    <div className="mt-3 space-y-2">
                      {v.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <input
                            value={item.name}
                            onChange={(e) => updateOption(v.id, item.id, { name: e.target.value })}
                            placeholder="Nome da opção (ex: Média)"
                            className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                          />
                          <div className="flex items-center gap-1 text-sm">
                            <span className="text-muted-foreground">+R$</span>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.price}
                              onChange={(e) => updateOption(v.id, item.id, { price: Number(e.target.value) })}
                              className="w-20 rounded-lg border border-input bg-background px-2 py-2 text-sm outline-none focus:border-ring"
                            />
                          </div>
                          <button type="button" onClick={() => removeOption(v.id, item.id)} aria-label="Remover opção" className="text-red-500 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addOption(v.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-input px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                      >
                        <Plus className="h-3 w-3" /> Adicionar opção
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 flex gap-3 border-t bg-card px-5 py-4">
          <button onClick={onClose} className="flex-1 rounded-xl border py-3 text-sm font-bold hover:bg-accent">
            Cancelar
          </button>
          <button
            onClick={() => void save()}
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {product ? "Salvar alterações" : "Criar produto"}
          </button>
        </div>
      </div>
    </div>
  );
}