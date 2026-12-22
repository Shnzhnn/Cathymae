import { useState } from "react";
import { Grid2X2, List, Plus, SquarePen, Trash2 } from "lucide-react";
import { useStore } from "../../context/Store";
import {
  Confirm,
  Empty,
  Field,
  Modal,
  PageTitle,
  Photo,
} from "../../components/common/UI";
import { SearchInput, Table } from "../../components/admin/AdminUI";
import { formValues, id, match, money, uploadImage } from "../../utils/format";

function Editor({ item, category, onClose }) {
  const { data, change } = useStore();
  const [image, setImage] = useState(item?.image || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const collection = category ? "categories" : "products";
  const label = category ? "Category" : "Food";
  async function pick(file) {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      setImage(await uploadImage(file));
    } catch {
      setError("This image could not be opened.");
    } finally {
      setLoading(false);
    }
  }
  function submit(event) {
    event.preventDefault();
    const values = formValues(event);
    const name = values.name.trim();
    if (!name) return setError("Enter a name.");
    if (
      category &&
      (name.toLowerCase() === "all foods" ||
        data.categories.some(
          (c) =>
            c.id !== item?.id && c.name.toLowerCase() === name.toLowerCase(),
        ))
    )
      return setError("Choose a unique category name.");
    if (!category && !values.description.trim())
      return setError("Enter a description.");
    const entry = category
      ? { ...item, id: item?.id || id(), name, image }
      : {
          ...item,
          id: item?.id || id(),
          name,
          image,
          category: values.category,
          description: values.description.trim(),
          price: Number(values.price),
          available: !!values.available,
          rating: item?.rating || 4.7,
          best: item?.best || false,
        };
    const ok = change(
      (state) => ({
        ...state,
        [collection]: item
          ? state[collection].map((p) => (p.id === item.id ? entry : p))
          : [...state[collection], entry],
        products: category
          ? item
            ? state.products.map((p) =>
                p.category === item.name ? { ...p, category: name } : p,
              )
            : state.products
          : item
            ? state.products.map((p) => (p.id === item.id ? entry : p))
            : [...state.products, entry],
      }),
      label + (item ? " updated." : " added."),
    );
    if (ok) onClose();
  }
  return (
    <Modal title={(item ? "Edit " : "Add ") + label} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field
          label={label + " name"}
          name="name"
          required
          maxLength={80}
          defaultValue={item?.name}
        />
        {!category && (
          <>
            <div className="form-grid">
              <Field label="Category">
                <select
                  name="category"
                  required
                  defaultValue={item?.category || ""}
                >
                  <option value="" disabled>
                    Choose category
                  </option>
                  {data.categories.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field
                label="Price (PHP)"
                name="price"
                type="number"
                min=".01"
                max="99999"
                step=".01"
                required
                defaultValue={item?.price}
              />
            </div>
            <Field label="Description">
              <textarea
                name="description"
                required
                maxLength={300}
                defaultValue={item?.description}
              />
            </Field>
          </>
        )}
        <Field
          label={category ? "Category image (optional)" : "Food image"}
          type="file"
          accept="image/*"
          onChange={(e) => pick(e.target.files[0])}
        />
        {image && (
          <Photo src={image} alt="Image preview" className="upload-preview" />
        )}
        {!category && (
          <label className="check">
            <input
              type="checkbox"
              name="available"
              defaultChecked={item?.available ?? true}
            />{" "}
            Available to customers
          </label>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions justify-end">
          <button type="button" className="btn secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={loading}>
            {loading ? "Preparing image…" : "Save " + label}
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function Catalog({ category = false }) {
  const { data, change, notify } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [stock, setStock] = useState("");
  const [grid, setGrid] = useState(true);
  const [dialog, setDialog] = useState(null);
  const collection = category ? "categories" : "products";
  const label = category ? "Category" : "Food";
  const count = (name) =>
    data.products.filter((p) => p.category === name).length;
  const rows = data[collection].filter(
    (p) =>
      match(query, p.name, p.category, p.description) &&
      (!filter || p.category === filter) &&
      (!stock || p.available === (stock === "yes")),
  );
  function remove(item) {
    if (category && count(item.name)) {
      notify("Move or delete the dishes in this category first.", true);
      setDialog(null);
      return;
    }
    if (
      change(
        (s) => ({
          ...s,
          [collection]: s[collection].filter((p) => p.id !== item.id),
          carts: category
            ? s.carts
            : Object.fromEntries(
                Object.entries(s.carts).map(([owner, lines]) => [
                  owner,
                  lines.filter((line) => line.productId !== item.id),
                ]),
              ),
          favorites: category
            ? s.favorites
            : Object.fromEntries(
                Object.entries(s.favorites).map(([owner, ids]) => [
                  owner,
                  ids.filter((value) => value !== item.id),
                ]),
              ),
        }),
        label + " deleted.",
      )
    )
      setDialog(null);
  }
  const buttons = (item) => (
    <div className="actions">
      <button
        className="btn secondary small"
        onClick={() => setDialog({ type: "edit", item })}
      >
        <SquarePen size={15} /> Edit
      </button>
      <button
        className="icon-btn deleting"
        aria-label={"Delete " + item.name}
        onClick={() => setDialog({ type: "delete", item })}
      >
        <Trash2 size={17} />
      </button>
    </div>
  );
  return (
    <>
      <PageTitle
        title={category ? "Categories" : "Food Menu"}
        copy={
          category
            ? "Organize the categories shown to customers."
            : "Manage the dishes, prices and availability on your menu."
        }
        action={
          <button
            className="btn primary"
            onClick={() => setDialog({ type: "edit" })}
          >
            <Plus size={19} /> Add {label}
          </button>
        }
      />
      <section className="panel admin-panel">
        <div className="filter-row">
          <SearchInput
            value={query}
            onChange={setQuery}
            label={category ? "Search categories" : "Search foods"}
          />
          {!category && (
            <>
              <select
                aria-label="Category filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All categories</option>
                {data.categories.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                aria-label="Availability filter"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              >
                <option value="">All availability</option>
                <option value="yes">Available</option>
                <option value="no">Sold out</option>
              </select>
              <div className="actions">
                <button
                  className={"icon-btn " + (grid ? "chosen" : "")}
                  aria-pressed={grid}
                  aria-label="Grid layout"
                  onClick={() => setGrid(true)}
                >
                  <Grid2X2 size={19} />
                </button>
                <button
                  className={"icon-btn " + (!grid ? "chosen" : "")}
                  aria-pressed={!grid}
                  aria-label="Table layout"
                  onClick={() => setGrid(false)}
                >
                  <List size={19} />
                </button>
              </div>
            </>
          )}
        </div>
        {!rows.length ? (
          <Empty
            title={"No " + (category ? "categories" : "foods") + " found"}
          />
        ) : !grid && !category ? (
          <Table
            caption="Food products"
            columns={["Food", "Category", "Price", "Availability", "Actions"]}
            rows={rows}
            row={(p) => [
              <div className="actions">
                <Photo src={p.image} className="thumb" />
                <b>{p.name}</b>
              </div>,
              p.category,
              money(p.price),
              <span className={"availability " + (p.available ? "" : "sold")}>
                {p.available ? "Available" : "Sold out"}
              </span>,
              buttons(p),
            ]}
          />
        ) : (
          <div className="admin-catalog">
            {rows.map((p) => (
              <article className="food-card" key={p.id}>
                <Photo src={p.image} alt={p.name} className="catalog-photo" />
                <div className="food-content">
                  <h3>{p.name}</h3>
                  {category ? (
                    <p>{count(p.name)} food products</p>
                  ) : (
                    <>
                      <p>
                        {p.category} · {money(p.price)}
                      </p>
                      <span
                        className={
                          "availability " + (p.available ? "" : "sold")
                        }
                      >
                        {p.available ? "Available" : "Sold out"}
                      </span>
                    </>
                  )}
                  {buttons(p)}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {dialog?.type === "edit" && (
        <Editor
          item={dialog.item}
          category={category}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "delete" && (
        <Confirm
          title={"Delete " + label.toLowerCase() + "?"}
          description={"Remove " + dialog.item.name + " from the menu."}
          action={"Delete " + label}
          onClose={() => setDialog(null)}
          onConfirm={() => remove(dialog.item)}
        />
      )}
    </>
  );
}
