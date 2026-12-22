const dishes = [
  [
    "Classic Cheeseburger",
    "Burgers",
    129,
    "Flame-grilled beef, American cheese and tangy house sauce.",
    "1568901346375-23c9450c58cd",
  ],
  [
    "Double Beef Burger",
    "Burgers",
    189,
    "Two smashed patties, melted cheese, pickles and house sauce.",
    "1550547660-d9450f859349",
  ],
  [
    "Crispy Chicken Burger",
    "Burgers",
    149,
    "Crispy chicken, fresh slaw and creamy dressing.",
    "1562967914-608f82629710",
  ],
  [
    "Pepperoni Pizza",
    "Pizza",
    299,
    "Mozzarella, tangy tomato sauce and crisp pepperoni.",
    "1628840042765-356cda07504e",
  ],
  [
    "Hawaiian Pizza",
    "Pizza",
    279,
    "Sweet pineapple, smoked ham and mozzarella.",
    "1574071318508-1cdbab80d002",
  ],
  [
    "Four Cheese Pizza",
    "Pizza",
    329,
    "A bubbling blend of mozzarella, cheddar, parmesan and blue cheese.",
    "1513104890138-7c749659a591",
  ],
  [
    "Chicken Teriyaki Rice",
    "Rice Meals",
    159,
    "Soy-glazed chicken over steamed rice with sesame and greens.",
    "1546069901-ba9599a7e63c",
  ],
  [
    "Pork Sisig Rice",
    "Rice Meals",
    149,
    "Sizzling chopped pork with onions, calamansi and rice.",
    "1603133872878-684f208fb84b",
  ],
  [
    "Beef Tapa Rice",
    "Rice Meals",
    169,
    "Marinated beef with garlic rice and a sunny-side egg.",
    "1512058564366-18510be2db19",
  ],
  [
    "Crispy Fried Chicken",
    "Chicken",
    129,
    "Golden crispy chicken with pepper gravy.",
    "1626082927389-6cd097cdc6ec",
  ],
  [
    "Buffalo Wings",
    "Chicken",
    199,
    "Crispy wings tossed in a tangy cayenne glaze.",
    "1608039829572-78524f79c4c7",
  ],
  [
    "Creamy Carbonara",
    "Pasta",
    169,
    "Creamy pasta with smoked bacon and shaved parmesan.",
    "1612874742237-6526221588e3",
  ],
  [
    "Spaghetti Bolognese",
    "Pasta",
    149,
    "Spaghetti tossed in slow-simmered beef and tomato sauce.",
    "1551183053-bf91a1d81141",
  ],
  [
    "Iced Coffee",
    "Drinks",
    89,
    "Espresso over ice with chilled milk.",
    "1461023058943-07fcbe16d735",
  ],
  [
    "Mango Shake",
    "Drinks",
    99,
    "Ripe Philippine mango blended with milk and ice.",
    "1505252585461-04db1eb84625",
  ],
  [
    "Lemon Iced Tea",
    "Drinks",
    59,
    "Black tea with fresh lemon and plenty of ice.",
    "1499638673689-79a0b5115d87",
  ],
  [
    "Chocolate Cake",
    "Desserts",
    119,
    "Moist cocoa layers with silky chocolate frosting.",
    "1578985545062-69928b1d9587",
  ],
  [
    "Ice Cream Sundae",
    "Desserts",
    79,
    "Vanilla ice cream, chocolate sauce and crunchy toppings.",
    "1563805042-7684c019e1cb",
  ],
];
export const photos = (id) =>
  "https://images.unsplash.com/photo-" +
  id +
  "?auto=format&fit=crop&w=1000&q=82";
export const products = dishes.map(
  ([name, category, price, description, image], i) => ({
    id: "food-" + (i + 1),
    name,
    category,
    price,
    description,
    image: photos(image),
    rating: [4.9, 4.8, 4.7, 4.9, 4.8][i % 5],
    available: i !== 5,
    best: [0, 3, 6, 9, 13, 16].includes(i),
  }),
);
export const categories = [...new Set(products.map((p) => p.category))].map(
  (name) => ({
    id: name,
    name,
    image: products.find((p) => p.category === name).image,
  }),
);
export const stages = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Picked Up",
  "Out for Delivery",
  "Delivered",
];
export const endStatuses = ["Delivered", "Cancelled", "Rejected"];
export const statuses = [...stages, "Cancelled", "Rejected"];
export const settings = {
  name: "Foodie Express",
  email: "hello@foodieexpress.com",
  phone: "0917 555 0123",
  address: "Jasaan, Misamis Oriental",
  opening: "10:00",
  closing: "21:00",
  fee: 39,
  notifications: true,
};
const people = [
  ["Mika Reyes", "customer@foodieexpress.com"],
  ["Paolo Santos", "paolo@example.com"],
  ["Andrea Lim", "andrea@example.com"],
  ["Jules Navarro", "jules@example.com"],
  ["Bea Villanueva", "bea@example.com"],
  ["Rafael Cruz", "rafael@example.com"],
  ["Nica Flores", "nica@example.com"],
  ["Enzo Ramos", "enzo@example.com"],
];
export const users = [
  {
    id: "admin",
    name: "Admin",
    role: "admin",
    email: "admin@foodieexpress.com",
    password: "admin123",
    phone: settings.phone,
    addresses: [],
  },
  ...people.map(([name, email], i) => ({
    id: "customer-" + i,
    name,
    email,
    role: "customer",
    password: i === 0 ? "customer123" : null,
    phone: "0917555010" + i,
    addresses: [],
    created: new Date(Date.now() - (45 + i) * 86400000).toISOString(),
  })),
];
export const orders = Array.from({ length: 18 }, (_, i) => {
  const user = users[1 + (i % 8)],
    product = products[(i * 3) % products.length],
    quantity = (i % 3) + 1;
  const status = i < 4 ? stages[i] : i === 6 ? "Cancelled" : "Delivered";
  const date = new Date(
    Date.now() - Math.floor(i / 2) * 86400000,
  ).toISOString();
  return {
    id: "FE-" + (111 + i),
    userId: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    street: "18 Mabini Street",
    barangay: "Poblacion",
    city: "Jasaan",
    instructions: "",
    payment: i % 2 ? "GCash (simulation)" : "Cash on Delivery",
    created: date,
    status,
    updated: date,
    items: [{ ...product, quantity, note: "" }],
    subtotal: product.price * quantity,
    fee: 39,
    discount: 0,
    total: product.price * quantity + 39,
  };
});
