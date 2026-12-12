export type Food = { vn: string; en: string; d: string; p: number; img: string };
export type Drink = { n: string; s: string; m: number; l?: number; tag?: string };
export type DrinkGroup = { t: string; img: string; items: Drink[] };

export const food: Food[] = [
  { vn: "Phở Bò", en: "Beef Pho", d: "Tender beef in aromatic broth", p: 279, img: "beef-pho" },
  { vn: "Phở Gà", en: "Chicken Pho", d: "Tender chicken in aromatic broth", p: 259, img: "chicken-pho" },
  { vn: "Bánh Mì Heo", en: "Pork Banh Mi", d: "Crispy baguette, savory pork", p: 199, img: "pork-banhmi" },
  { vn: "Bánh Mì Gà Xé", en: "Shredded Chicken Banh Mi", d: "Crispy baguette, savory chicken", p: 199, img: "chicken-banhmi" },
  { vn: "Gỏi Cuốn", en: "Fresh Spring Rolls", d: "Fresh rolls with vibrant herbs", p: 199, img: "fresh-rolls" },
  { vn: "Chả Giò Chiên", en: "Fried Spring Rolls", d: "Crispy rolls, savory filling", p: 199, img: "fried-rolls" },
  { vn: "Cơm Gà Xối Mỡ", en: "Crispy Fried Chicken Rice", d: "Crispy chicken, fragrant rice", p: 259, img: "chicken-rice" },
  { vn: "Cơm Tấm", en: "Grilled Pork Broken Rice", d: "Grilled pork over broken rice", p: 289, img: "com-tam" },
];

const D = (n: string, s: string, m: number, l?: number, tag?: string): Drink => ({ n, s, m, l, tag });

export const drinks: DrinkGroup[] = [
  { t: "Vietnamese Coffee", img: "vcoffee", items: [D("Egg Coffee", "Signature Vietnamese", 179, undefined, "Signature"), D("Iced Egg Coffee", "Creamy & chilled", 179), D("Milk Coffee", "Rich & creamy", 149, 169), D("Salted Coffee", "Sweet & savory", 169, 189), D("Caramel Macchiato", "Caramel indulgence", 209, 229)] },
  { t: "Espresso Classic", img: "espresso", items: [D("Americano", "Bold & smooth", 119, 139), D("Latte", "Silky & smooth", 149, 169), D("Hot Latte", "Warm & smooth", 149), D("Cappuccino", "Rich & frothy", 149, 169), D("Spanish Latte", "Sweet & creamy", 159, 179)] },
  { t: "Frappé", img: "frappe", items: [D("Coconut Coffee", "Tropical coffee", 169, 189), D("Cookie Frappé", "Cookie lover's pick", 219, 239), D("Caramel Frappé", "Caramel dream", 209, 229), D("Matcha Frappé", "Matcha bliss", 209, 229)] },
  { t: "Matcha", img: "matcha", items: [D("Matcha Latte", "Creamy matcha", 159, 179), D("Caramel Matcha", "Caramel matcha bliss", 209, 229), D("Strawberry Matcha", "Berry matcha twist", 179, 199), D("Matcha Cookie", "Matcha cookie treat", 199, 219)] },
  { t: "Cold Brew", img: "coldbrew", items: [D("Pineapple", "Tropical refreshment", 149, 169), D("Coconut", "Coco fresh", 149, 169), D("Ruby Grapefruit Frappé", "Zesty & fruity", 159, 179)] },
  { t: "Special Milk", img: "milk", items: [D("Brown Sugar Milk Boba", "Creamy & chewy", 169, 189)] },
  { t: "Fruit Tea", img: "fruittea", items: [D("Tamarind Iced Drink", "Sweet & tangy", 129, 149), D("Ruby Grapefruit Tea", "Citrus refreshment", 189, 209), D("Peach Mango Tea", "Tropical fruit tea", 189, 209)] },
  { t: "Smoothie", img: "smoothie", items: [D("Mango", "Mango bliss", 189, 209), D("Strawberry", "Strawberry bliss", 189, 209), D("Banana Peanut", "Nutty & creamy", 189, 209)] },
  { t: "Yogurt", img: "yogurt", items: [D("Blueberry", "Creamy & fruity", 169, 189), D("Mango", "Creamy & fruity", 169, 189), D("Strawberry", "Creamy & fruity", 169, 189)] },
];

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");
export const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();

export const SOCIALS = {
  facebook: "https://www.facebook.com/profile.php?id=61592060514101",
  instagram: "https://www.instagram.com/phin.vietcoffee",
  tiktok: "https://www.tiktok.com/@phin.viet.coffee",
  email: "mailto:phinviet2026@gmail.com",
};
