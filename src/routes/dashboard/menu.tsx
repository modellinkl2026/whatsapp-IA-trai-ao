import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Plus, Trash2, Copy, Eye, EyeOff, Star, Loader2, Package2 } from "lucide-react";
import { toast } from "sonner";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useMenu, useCombos, useCreateCategory, useUpdateCategory, useDeleteCategory, useReorderCategories, useUpdateProduct, useDeleteProduct, useDuplicateProduct, useReorderProducts, useSaveCombo, useDeleteCombo } from "@/lib/hooks";
import { ProductModal } from "@/components/admin/product-form";
import { formatBRL, uid } from "@/lib/format";
import type { Category, Combo, Product } from "@/lib/types";

export const Route = createFileRoute("/dashboard/menu")({
  component: MenuEditor,
});

const EMOJIS = ["🍔", "🍕", "🍟", "🥤", "🍰", "🥗", "🍗", "🍣", "🌭", "🍦", "🥗", "🍜", "🍩", "☕", "🍺", "🍇", "🍎", "🍛", "🍝", "🥪"];

function MenuEditor() {
  const { estId } = useCurrentEstablishment();
  const { data: menu, isLoading } = useMenu(estId);
  const { data: combos } = useCombos(estId);
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [editingCategoryId, setEditingCategoryId] = useState<string | undefined>(undefined);
  const [newCategory, setNewCategory] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryEmoji, setCategoryEmoji] = useState("🍔");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [comboModal, setComboModal] = useState<Combo | null | undefined>(undefined);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const categories = menu?.categories ?? [];
  const products = menu?.products ?? [];

  const catsById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();
  const reorderCategoriesMutation = useReorderCategories();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const duplicateProductMutation = useDuplicateProduct();
  const reorderProductsMutation = useReorderProducts();

  if (!estId) return null;
  if (isLoading) return <div className="skeleton h-40 w-full rounded-2xl" />;

  const saveCategory = async () => {
    if (!categoryName.trim()) return toast.error("Informe o nome da categoria");
    try {
      if (editingCategory) {
        await updateCategoryMutation.mutateAsync({ id: editingCategory.id, establishmentId: estId, name: categoryName.trim(), emoji: categoryEmoji });
        toast.success("Categoria atualizada!");
      } else {
        await createCategoryMutation.mutateAsync({ establishmentId: estId, name: categoryName.trim(), emoji: categoryEmoji });
        toast.success("Categoria criada!");
      }
      setNewCategory(false);
      setEditingCategory(null);
      setCategoryName("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao salvar");
    }
  };

  const confirmDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`Excluir a categoria "${cat.name}"? Todos os produtos dela serão removidos.`)) return;
    try {
      await deleteCategoryMutation.mutateAsync({ id: cat.id, establishmentId: estId });
      toast.success("Categoria excluída");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao excluir");
    }
  };

  const toggleProduct = async (p: Product) => {
    try {
      await updateProductMutation.mutateAsync({ id: p.id, establishmentId: estId, active: !p.active });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao atualizar");
    }
  };

  const confirmDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Excluir "${p.name}"?`)) return;
    try {
      await deleteProductMutation.mutateAsync({ id: p.id, establishmentId: estId });
      toast.success("Produto excluído");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao excluir");
    }
  };

  const duplicate = async (p: Product) => {
    try {
      await duplicateProductMutation.mutateAsync({ id: p.id, establishmentId: estId });
      toast.success("Produto duplicado");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao duplicar");
    }
  };

  const onCategoryDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = categories.findIndex((c) => c.id === active.id);
    const newIndex = categories.findIndex((c) => c.id === over.id);
    const next = arrayMove(categories, oldIndex, newIndex);
    void reorderCategoriesMutation.mutateAsync({ establishmentId: estId, ids: next.map((c) => c.id) });
  };

  const onProductDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = products.findIndex((p) => p.id === active.id);
    const newIndex = products.findIndex((p) => p.id === over.id);
    const next = arrayMove(products, oldIndex, newIndex);
    void reorderProductsMutation.mutateAsync({ establishmentId: estId, ids: next.map((p) => p.id) });
  };

  const catProducts = (catId: string) =>
    products
      .filter((p) => p.category_id === catId)
      .sort((a, b) => a.order - b.order);

  const completion = useMemo(() => {
    const hasCategories = categories.length > 0;
    const hasProducts = products.length > 0;
    const withPhotos = products.filter((p) => p.image).length;
    const score = (hasCategories ? 30 : 0) + (hasProducts ? 40 : 0) + (products.length && withPhotos === products.length ? 15 : products.length ? 7 : 0) + (categories.length >= 3 ? 15 : categories.length ? 7 : 0);
    return Math.min(100, score);
  }, [categories, products]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Cardápio</h1>
          <p className="text-sm text-muted-foreground">Categorias e produtos — arraste para reordenar</p>
        </div>
        <button
          onClick={() => {
            setEditingCategory(null);
            setCategoryName("");
            setCategoryEmoji("🍔");
            setNewCategory(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Nova categoria
        </button>
      </div>

      {completion < 100 && (
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between text-sm">
            <p className="font-bold">Seu cardápio está {completion}% completo</p>
            <span className="text-xs text-muted-foreground">{completion}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${completion}%` }} />
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onCategoryDragEnd}>
        <SortableContext items={categories.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-6">
            {categories.length === 0 && (
              <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
                <p className="text-lg font-bold">Bem-vindo! 👋</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  Comece criando sua primeira categoria, como "Hambúrgueres" ou "Pizzas". Depois é só adicionar os produtos.
                </p>
                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryName("");
                    setCategoryEmoji("🍔");
                    setNewCategory(true);
                  }}
                  className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:brightness-110"
                >
                  Criar primeira categoria
                </button>
              </div>
            )}

            {categories.map((cat) => (
              <div key={cat.id} className="rounded-2xl border bg-card shadow-sm">
                <SortableCategoryRow cat={cat} onEdit={() => { setEditingCategory(cat); setCategoryName(cat.name); setCategoryEmoji(cat.emoji); setNewCategory(true); }} onDelete={() => void confirmDeleteCategory(cat)} />
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onProductDragEnd}>
                  <SortableContext items={catProducts(cat.id).map((p) => p.id)} strategy={verticalListSortingStrategy}>
                    <div className="divide-y px-2 pb-2">
                      {catProducts(cat.id).map((p) => (
                        <SortableProductRow
                          key={p.id}
                          product={p}
                          onEdit={() => setEditingProduct(p)}
                          onToggle={() => void toggleProduct(p)}
                          onDelete={() => void confirmDeleteProduct(p)}
                          onDuplicate={() => void duplicate(p)}
                        />
                      ))}
                      {catProducts(cat.id).length === 0 && (
                        <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                          Nenhum produto nesta categoria ainda
                        </p>
                      )}
                      <button
                        onClick={() => {
                          setEditingProduct(null);
                          setEditingCategoryId(cat.id);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-input px-4 py-3 text-sm font-semibold text-muted-foreground transition hover:border-ring hover:text-foreground"
                      >
                        <Plus className="h-4 w-4" /> Adicionar produto em {cat.name}
                      </button>
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Combos */}
      <div className="rounded-2xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Package2 className="h-4 w-4 text-primary" /> Combos
            </h2>
            <p className="text-xs text-muted-foreground">Ex: Combo Casal com 2 hambúrgueres + batata + refrigerantes</p>
          </div>
          <button
            onClick={() => setComboModal(null)}
            className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Novo combo
          </button>
        </div>
        <div className="divide-y">
          {(combos ?? []).map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-5 py-3.5">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <Package2 className="h-5 w-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{c.name}</p>
                <p className="text-xs text-muted-foreground">
                  {c.items.map((i) => `${i.quantity}x ${i.name}`).join(" · ") || "Sem itens"}
                </p>
              </div>
              <div className="text-right">
                {c.promo_price != null && c.promo_price < c.price ? (
                  <>
                    <p className="text-xs text-muted-foreground line-through">{formatBRL(c.price)}</p>
                    <p className="text-sm font-extrabold text-primary">{formatBRL(c.promo_price)}</p>
                  </>
                ) : (
                  <p className="text-sm font-extrabold">{formatBRL(c.price)}</p>
                )}
              </div>
              <button onClick={() => setComboModal(c)} aria-label="Editar combo" className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground">
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          ))}
          {(combos ?? []).length === 0 && <p className="px-5 py-8 text-center text-xs text-muted-foreground">Nenhum combo criado ainda</p>}
        </div>
      </div>

      {/* Modal categoria */}
      {newCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setNewCategory(false)}>
          <div className="w-full max-w-md rounded-3xl bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-extrabold">{editingCategory ? "Editar categoria" : "Nova categoria"}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Nome *</label>
                <input
                  autoFocus
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && void saveCategory()}
                  placeholder="Ex: Hambúrgueres"
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Emoji</label>
                <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setCategoryEmoji(e)}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition ${categoryEmoji === e ? "bg-primary/15 ring-2 ring-primary" : "hover:bg-muted"}`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setNewCategory(false)} className="flex-1 rounded-xl border py-3 text-sm font-bold hover:bg-accent">
                  Cancelar
                </button>
                <button
                  onClick={() => void saveCategory()}
                  disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
                >
                  {(createCategoryMutation.isPending || updateCategoryMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin" />}
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {(editingProduct !== undefined || editingCategoryId) && (
        <ProductModal
          open
          onClose={() => {
            setEditingProduct(undefined);
            setEditingCategoryId(undefined);
          }}
          establishmentId={estId}
          categories={categories}
          product={editingProduct}
          categoryId={editingCategoryId}
        />
      )}

      {comboModal !== undefined && (
        <ComboModal
          combo={comboModal}
          onClose={() => setComboModal(undefined)}
          establishmentId={estId}
          onSave={(c) => {
            setComboModal(undefined);
            toast.success(c.id ? "Combo atualizado!" : "Combo criado!");
          }}
        />
      )}
    </div>
  );
}

function SortableCategoryRow({ cat, onEdit, onDelete }: { cat: Category; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cat.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 px-4 py-3.5 ${isDragging ? "relative z-10 opacity-80 shadow-lg" : ""}`}
    >
      <button {...attributes} {...listeners} aria-label="Arrastar categoria" className="cursor-grab text-muted-foreground/50 hover:text-muted-foreground active:cursor-grabbing">
        <GripVertical className="h-5 w-5" />
      </button>
      <span className="text-xl">{cat.emoji}</span>
      <span className="flex-1 text-sm font-bold">{cat.name}</span>
      <button onClick={onEdit} aria-label="Editar categoria" className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground">
        <Pencil className="h-4 w-4" />
      </button>
      <button onClick={onDelete} aria-label="Excluir categoria" className="rounded-full p-2 text-red-500 hover:bg-red-500/10">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function SortableProductRow({
  product,
  onEdit,
  onToggle,
  onDelete,
  onDuplicate,
}: {
  product: Product;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: product.id });
  const displayPrice = product.promo_price != null && product.promo_price < product.price ? product.promo_price : product.price;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 px-3 py-3 ${isDragging ? "relative z-10 rounded-xl bg-card opacity-80 shadow-lg" : ""}`}
    >
      <button {...attributes} {...listeners} aria-label="Arrastar produto" className="cursor-grab text-muted-foreground/50 hover:text-muted-foreground active:cursor-grabbing">
        <GripVertical className="h-4 w-4" />
      </button>
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-base">{product.name[0]?.toUpperCase()}</span>
      )}
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-bold ${!product.active ? "text-muted-foreground line-through" : ""}`}>
          {product.name}
          {product.featured && <Star className="ml-1 inline h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {product.variants.length > 0 ? `${product.variants.length} variação(ões) · ` : ""}
          {product.promo_price != null && product.promo_price < product.price ? (
            <>
              <span className="line-through">{formatBRL(product.price)}</span>{" "}
              <span className="font-bold text-primary">{formatBRL(product.promo_price)}</span>
            </>
          ) : (
            formatBRL(product.price)
          )}
        </p>
      </div>
      <button
        onClick={onToggle}
        aria-label={product.active ? "Desativar produto" : "Ativar produto"}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${product.active ? "bg-green-500" : "bg-muted"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${product.active ? "left-[22px]" : "left-0.5"}`} />
      </button>
      <button onClick={onEdit} aria-label="Editar produto" className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground">
        <Pencil className="h-4 w-4" />
      </button>
      <button onClick={onDuplicate} aria-label="Duplicar produto" className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground">
        <Copy className="h-4 w-4" />
      </button>
      <button onClick={onDelete} aria-label="Excluir produto" className="rounded-full p-2 text-red-500 hover:bg-red-500/10">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function ComboModal({
  combo,
  onClose,
  establishmentId,
  onSave,
}: {
  combo: Combo | null;
  onClose: () => void;
  establishmentId: string;
  onSave: (c: Combo) => void;
}) {
  const { data: menu } = useMenu(establishmentId);
  const [name, setName] = useState(combo?.name ?? "");
  const [description, setDescription] = useState(combo?.description ?? "");
  const [price, setPrice] = useState(combo ? String(combo.price) : "");
  const [promoPrice, setPromoPrice] = useState(combo?.promo_price != null ? String(combo.promo_price) : "");
  const [image, setImage] = useState<string | null>(combo?.image ?? null);
  const [items, setItems] = useState(combo?.items ?? [{ id: uid(), name: "", quantity: 1 }]);
  const saveMutation = useSaveCombo();

  const addItem = () => setItems([...items, { id: uid(), name: "", quantity: 1 }]);

  const save = async () => {
    if (!name.trim()) return toast.error("Informe o nome do combo");
    if (!items.some((i) => i.name.trim())) return toast.error("Adicione ao menos um item ao combo");
    const priceNum = Number(price.replace(",", "."));
    if (!priceNum || priceNum <= 0) return toast.error("Informe um preço válido");
    try {
      const saved = await saveMutation.mutateAsync({
        establishmentId,
        id: combo?.id,
        name: name.trim(),
        description,
        price: priceNum,
        promo_price: promoPrice ? Number(promoPrice.replace(",", ".")) : null,
        image,
        items: items.map((i) => ({ ...i, name: i.name.trim(), quantity: Math.max(1, i.quantity) })),
      });
      onSave(saved);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao salvar");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-card p-6 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-extrabold">{combo ? "Editar combo" : "Novo combo"}</h2>
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
            <ImageUpload value={image} onChange={setImage} label="Foto do combo" />
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Nome *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Combo Casal" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Descrição</label>
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="2 hambúrgueres + batata + refrigerantes" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Preço (R$) *</label>
              <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="69,90" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Preço promocional</label>
              <input type="number" step="0.01" value={promoPrice} onChange={(e) => setPromoPrice(e.target.value)} placeholder="59,90" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold">Itens do combo</label>
              <button type="button" onClick={addItem} className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <Plus className="h-3 w-3" /> Item
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => setItems(items.map((i) => (i.id === item.id ? { ...i, quantity: Number(e.target.value) } : i)))}
                    className="w-14 rounded-lg border border-input bg-background px-2 py-2 text-center text-sm outline-none focus:border-ring"
                  />
                  <span className="text-xs text-muted-foreground">x</span>
                  <input
                    value={item.name}
                    onChange={(e) => setItems(items.map((i) => (i.id === item.id ? { ...i, name: e.target.value } : i)))}
                    placeholder="Ex: Hambúrguer artesanal"
                    className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                  />
                  <button type="button" onClick={() => setItems(items.filter((i) => i.id !== item.id))} aria-label="Remover item" className="text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground">Sugestão: selecione produtos do cardápio abaixo.</p>
              <div className="flex flex-wrap gap-1.5">
                {(menu?.products ?? []).slice(0, 8).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setItems([...items, { id: uid(), name: p.name, quantity: 1 }])}
                    className="rounded-full border border-input px-3 py-1 text-xs font-semibold hover:bg-accent"
                  >
                    + {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 rounded-xl border py-3 text-sm font-bold hover:bg-accent">
              Cancelar
            </button>
            <button
              onClick={() => void save()}
              disabled={saveMutation.isPending}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
            >
              {saveMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {combo ? "Salvar" : "Criar combo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}