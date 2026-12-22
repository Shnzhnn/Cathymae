import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { motion } from "framer-motion";
import { Empty } from "../common/UI";

export function SearchInput({ value, onChange, label = "Search" }) {
  return (
    <div className="search-input">
      <Search size={19} />
      <input
        type="search"
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export function Table({
  columns,
  rows,
  row,
  empty = "No results found",
  caption,
}) {
  if (!rows.length)
    return <Empty title={empty} copy="Try adjusting your search or filters." />;
  return (
    <div className="table-wrap" tabIndex={0} aria-label={caption}>
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.id}>
              {row(item).map((cell, index) => (
                <td key={columns[index]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function usePagination(rows, size = 8) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const active = Math.min(page, pages);
  return {
    rows: rows.slice((active - 1) * size, active * size),
    active,
    pages,
    setPage,
    total: rows.length,
  };
}
export function Pagination({ active, pages, setPage, total }) {
  return (
    <div className="pagination">
      <p>
        {total} {total === 1 ? "result" : "results"} · Page {active} of {pages}
      </p>
      <div className="actions">
        <button
          className="icon-btn"
          disabled={active === 1}
          onClick={() => setPage(active - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          className="icon-btn"
          disabled={active === pages}
          onClick={() => setPage(active + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
export function Stats({ items }) {
  return (
    <div className="stats-grid">
      {items.map(([Icon, label, value], index) => (
        <motion.article
          className="panel stat-card"
          key={label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06 }}
        >
          <span className={"stat-icon stat-" + index}>
            <Icon size={21} />
          </span>
          <p>{label}</p>
          <strong>{value}</strong>
        </motion.article>
      ))}
    </div>
  );
}
