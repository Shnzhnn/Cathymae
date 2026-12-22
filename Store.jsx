import { createContext, useContext, useEffect, useRef, useState } from "react";
import * as demo from "../data/demo";
import { id, totals } from "../utils/format";

import {applyWorkflow,migrate} from "../utils/delivery";

const Store = createContext(null);
const dataKey = "foodie-express-v2";
const sessionKey = "foodie-express-session";
const seed = {
  products: demo.products,
  categories: demo.categories,
  users: demo.users,
  orders: demo.orders,
  settings: demo.settings,
  carts: {},
  favorites: {},
  promos: {},
  activity: [],
};
function read(storage, key) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}
export const useStore = () => useContext(Store);
export function StoreProvider({ children }) {
  const [data, setData] = useState(() => migrate(read(localStorage, dataKey) || seed));
  const [session, setSession] = useState(
    () => read(sessionStorage, sessionKey) || read(localStorage, sessionKey),
  );
  const [toast, setToast] = useState(null);
  const current = useRef(data);
  const timer = useRef();
  const notify = (message, error = false) => {
    clearTimeout(timer.current);
    setToast({ message, error });
    timer.current = setTimeout(() => setToast(null), 3400);
  };
  useEffect(() => {
    function sync(event) {
      if (event.key === dataKey) {
        current.current = migrate(read(localStorage, dataKey) || seed);
        setData(current.current);
      }
      if (event.key === sessionKey && !read(sessionStorage, sessionKey))
        setSession(read(localStorage, sessionKey));
    }
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("storage", sync);
      clearTimeout(timer.current);
    };
  }, []);
  function change(update, message) {
    const previous = migrate(read(localStorage, dataKey) || current.current);
    const next = update(previous);
    if (!next) return false;
    try {
      localStorage.setItem(dataKey, JSON.stringify(next));
    } catch {
      notify(
        "Browser storage is full or unavailable. Your changes were not saved.",
        true,
      );
      return false;
    }
    current.current = next;
    setData(next);
    if (message) notify(message);
    return true;
  }
  const user = data.users.find((person) => person.id === session && (person.role !== "rider" || person.enabled));
  const owner = user?.role === "customer" ? user.id : "guest";
  const cart = (data.carts[owner] || [])
    .map((line) => ({
      ...line,
      ...data.products.find((p) => p.id === line.productId),
    }))
    .filter((line) => line.id);
  const promo = data.promos[owner] || "";
  const favoriteIds = data.favorites[owner] || [];
  function login(email, password, remember) {
    const person = current.current.users.find(
      (p) =>
        p.email === email.trim().toLowerCase() &&
        p.password &&
        p.password === password && (p.role !== "rider" || p.enabled),
    );
    if (!person) return null;
    if (
      person.role === "customer" &&
      !change((s) => ({
        ...s,
        carts: {
          ...s.carts,
          guest: [],
          [person.id]: [
            ...(s.carts[person.id] || []),
            ...(s.carts.guest || []),
          ],
        },
        favorites: {
          ...s.favorites,
          guest: [],
          [person.id]: [
            ...new Set([
              ...(s.favorites[person.id] || []),
              ...(s.favorites.guest || []),
            ]),
          ],
        },
        promos: {
          ...s.promos,
          guest: "",
          [person.id]: s.promos.guest || s.promos[person.id] || "",
        },
      }))
    )
      return null;
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    (remember ? localStorage : sessionStorage).setItem(
      sessionKey,
      JSON.stringify(person.id),
    );
    setSession(person.id);
    return person.role;
  }
  function logout() {
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    setSession(null);
  }
  function register(values) {
    const email = values.email.trim().toLowerCase();
    if (current.current.users.some((p) => p.email === email)) {
      notify("This email already has an account.", true);
      return false;
    }
    return change(
      (s) => ({
        ...s,
        users: [
          ...s.users,
          {
            id: id(),
            name: values.name.trim(),
            email,
            phone: values.phone,
            password: values.password,
            role: "customer",
            addresses: [],
            created: new Date().toISOString(),
          },
        ],
      }),
      "Customer account created.",
    );
  }
  function add(productId, quantity = 1, note = "") {
    const product = current.current.products.find((p) => p.id === productId);
    if (!product?.available) {
      notify("This dish is currently unavailable.", true);
      return false;
    }
    const clean = note.trim();
    return change((s) => {
      const lines = s.carts[owner] || [];
      const existing = lines.find(
        (line) => line.productId === productId && line.note === clean,
      );
      const next = existing
        ? lines.map((line) =>
            line.key === existing.key
              ? { ...line, quantity: Math.min(99, line.quantity + quantity) }
              : line,
          )
        : [...lines, { key: id(), productId, quantity, note: clean }];
      return { ...s, carts: { ...s.carts, [owner]: next } };
    }, product.name + " added to your cart.");
  }
  function quantity(key, value) {
    change(
      (s) => ({
        ...s,
        carts: {
          ...s.carts,
          [owner]: (s.carts[owner] || []).flatMap((line) =>
            line.key !== key
              ? [line]
              : value > 0
                ? [{ ...line, quantity: Math.min(99, value) }]
                : [],
          ),
        },
      }),
      value === 0 ? "Item removed from your cart." : null,
    );
  }
  function favorite(productId) {
    const exists = favoriteIds.includes(productId);
    change(
      (s) => ({
        ...s,
        favorites: {
          ...s.favorites,
          [owner]: exists
            ? favoriteIds.filter((x) => x !== productId)
            : [...favoriteIds, productId],
        },
      }),
      exists ? "Removed from favorites." : "Saved to favorites.",
    );
  }
  function place(values) {
    if (user?.role !== "customer") return null;
    const reference = "FE-" + id().slice(0, 8).toUpperCase();
    const success = change((s) => {
      const items = (s.carts[owner] || []).map((line) => ({
        ...line,
        ...s.products.find((p) => p.id === line.productId),
      }));
      if (!items.length || items.some((p) => !p.available)) {
        notify("Review your cart before placing the order.", true);
        return null;
      }
      const created = new Date().toISOString();
      const order = {
        ...values,
        ...totals(items, s.settings.fee, s.promos[owner]),
        id: reference,
        userId: user.id,
        created,
        updated: created,
        status: "Pending",
        history: [{status:"Pending",at:created}],
        items,
      };
      return {
        ...s,
        orders: [order, ...s.orders],
        carts: { ...s.carts, [owner]: [] },
        promos: { ...s.promos, [owner]: "" },
      };
    }, "Order placed.");
    return success ? reference : null;
  }
  function workflow(command,message) {
    return change(state=>{
      try { return applyWorkflow(state,user,command); }
      catch(error) { notify(error.message,true); return null; }
    },message);
  }
  const status=(orderId,value)=>workflow({type:"preparation",orderId,status:value},"Order status updated.");
  function updateProfile(values) {
    if (!user) return false;
    if (
      values.email &&
      current.current.users.some(
        (p) => p.id !== user.id && p.email === values.email,
      )
    ) {
      notify("This email already belongs to another account.", true);
      return false;
    }
    return change(
      (s) => ({
        ...s,
        users: s.users.map((p) => (p.id === user.id ? { ...p, ...values } : p)),
      }),
      "Profile updated.",
    );
  }
  return (
    <Store.Provider
      value={{
        data,
        user,
        login,
        logout,
        register,
        change,
        notify,
        toast,
        cart,
        promo,
        favoriteIds,
        favorite,
        quantity,
        add,
        place,
        status,
        workflow,
        updateProfile,
        setPromo: (code) =>
          change(
            (s) => ({ ...s, promos: { ...s.promos, [owner]: code } }),
            code ? "FOODIE10 applied." : "Promo removed.",
          ),
        myOrders: data.orders.filter((order) => order.userId === user?.id),
      }}
    >
      {children}
    </Store.Provider>
  );
}
