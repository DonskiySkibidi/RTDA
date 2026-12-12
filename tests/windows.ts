export const windows = [
  [320, 568],
  [375, 667],
  [390, 844],
  [719, 900],
  [720, 900],
  [768, 1024],
  [844, 390],
  [900, 500],
  [901, 501],
  [999, 800],
  [1000, 800],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
] as const;

export const destinations = [
  "38.926561%2C55.754603",
  "38.684474%2C55.340466",
  "39.63889%2C54.645874",
].map((point) => `https://yandex.ru/maps/?ll=${point}&z=17&pt=${point}%2Cpm2rdm`);
const phones = ["tel:+79999011094", "tel:+79165182572"];

export function order(width: number) {
  const menu = ["#I", "#P", "#U", "#M"];
  menu.splice(width < 720 ? 0 : 4, 0, "#C");
  return [
    "#I",
    "#H",
    ...menu,
    "#I",
    "#U",
    "#P",
    "#CI",
    "#U",
    "#I",
    "#CP",
    "#C",
    "#M",
    ...phones,
    "#M",
    "#U",
    ...destinations,
    ...phones,
    "#C",
    "#H",
    ...destinations,
  ];
}
