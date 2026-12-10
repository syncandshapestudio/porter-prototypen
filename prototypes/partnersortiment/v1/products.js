const products = [
  {
    "brand": "Nordhain Parkett",
    "name": "Eiche Natur · Landhausdiele",
    "partnerBrand": "Thalhofer Edition · Eigenmarke",
    "partnerName": "Edition Natur · Landhausdiele",
    "sku": "0160640033",
    "price": "102,78 €",
    "partnerPrice": "96,90 €",
    "carried": true,
    "image": "por/produkte/eiche-natur-landhausdiele.webp"
  },
  {
    "brand": "Nordhain Parkett",
    "name": "Eiche Hell · Parkett",
    "partnerBrand": "Thalhofer Edition · Eigenmarke",
    "partnerName": "Edition Hell · Parkett",
    "sku": "0160640034",
    "price": "88,50 €",
    "partnerPrice": "88,50 €",
    "carried": true,
    "image": "por/produkte/eiche-hell-parkett.webp"
  },
  {
    "brand": "Feldwerk Böden",
    "name": "Nussbaum · Holzdekor",
    "partnerBrand": "Feldwerk Böden",
    "partnerName": "Nussbaum · Holzdekor",
    "sku": "0160640035",
    "price": "79,90 €",
    "partnerPrice": "79,90 €",
    "carried": false,
    "image": "por/produkte/nussbaum-holzdekor.webp"
  },
  {
    "brand": "Feldwerk Böden",
    "name": "Kiefer Natur · Massivholz",
    "partnerBrand": "Feldwerk Böden",
    "partnerName": "Kiefer Natur · Massivholz",
    "sku": "0160640036",
    "price": "68,90 €",
    "partnerPrice": "68,90 €",
    "carried": true,
    "image": "por/produkte/kiefer-natur-massivholz.webp"
  },
  {
    "brand": "PORTER Kollektion",
    "name": "Eiche Honig · Designboden",
    "partnerBrand": "Thalhofer Edition · Eigenmarke",
    "partnerName": "Edition Honig · Designboden",
    "sku": "0160640037",
    "price": "54,90 €",
    "partnerPrice": "51,90 €",
    "carried": true,
    "image": "por/produkte/eiche-honig-designboden.webp"
  },
  {
    "brand": "Nordhain Parkett",
    "name": "Eiche Weiß · Landhausdiele",
    "partnerBrand": "Thalhofer Edition · Eigenmarke",
    "partnerName": "Edition Weiß · Landhausdiele",
    "sku": "0160640038",
    "price": "89,00 €",
    "partnerPrice": "89,00 €",
    "carried": true,
    "image": "por/produkte/eiche-weiss-landhausdiele.webp"
  },
  {
    "brand": "Feldwerk Böden",
    "name": "Nussbaum Dunkel · Parkett",
    "partnerBrand": "Feldwerk Böden",
    "partnerName": "Nussbaum Dunkel · Parkett",
    "sku": "0160640039",
    "price": "112,50 €",
    "partnerPrice": "112,50 €",
    "carried": false,
    "image": "por/produkte/nussbaum-dunkel-parkett.webp"
  },
  {
    "brand": "Nordhain Parkett",
    "name": "Eiche Klassik · Laminat",
    "partnerBrand": "Nordhain Parkett",
    "partnerName": "Eiche Klassik · Laminat",
    "sku": "0160640040",
    "price": "49,90 €",
    "partnerPrice": "49,90 €",
    "carried": true,
    "image": "por/produkte/eiche-klassik-laminat.webp"
  },
  {
    "category": "Wände",
    "name": "Wandpaneel Eiche Natur",
    "unit": "m²",
    "brand": "PORTER Kollektion",
    "sku": "160650010",
    "price": "44,90 €",
    "image": "por/produkte/wandpaneel-eiche-natur.webp"
  },
  {
    "category": "Wände",
    "name": "Akustikpaneel Nussbaum",
    "unit": "m²",
    "brand": "PORTER Kollektion",
    "sku": "160650011",
    "price": "53,90 €",
    "image": "por/produkte/akustikpaneel-nussbaum.webp"
  },
  {
    "category": "Türen",
    "name": "Innentür Eiche Natur",
    "unit": "Stk.",
    "brand": "PORTER Kollektion",
    "sku": "160650012",
    "price": "62,90 €",
    "image": "por/produkte/innentuer-eiche-natur.webp"
  },
  {
    "category": "Türen",
    "name": "Innentür Nussbaum",
    "unit": "Stk.",
    "brand": "PORTER Kollektion",
    "sku": "160650013",
    "price": "71,90 €",
    "image": "por/produkte/innentuer-nussbaum.webp"
  },
  {
    "category": "Fassade",
    "name": "Fassadenprofil Kiefer",
    "unit": "m²",
    "brand": "PORTER Kollektion",
    "sku": "160650014",
    "price": "80,90 €",
    "image": "por/produkte/fassadenprofil-kiefer.webp"
  },
  {
    "category": "Garten",
    "name": "Terrassendiele Eiche",
    "unit": "m²",
    "brand": "PORTER Kollektion",
    "sku": "160650015",
    "price": "89,90 €",
    "image": "por/produkte/terrassendiele-eiche.webp"
  },
  {
    "category": "Türen",
    "name": "Furniertür Eiche Hell",
    "unit": "Stk.",
    "brand": "PORTER Kollektion",
    "sku": "160650016",
    "price": "98,90 €",
    "image": "por/produkte/furniertuer-eiche-hell.webp"
  },
  {
    "category": "Türzargen",
    "name": "Umfassungszarge Eiche",
    "unit": "Stk.",
    "brand": "PORTER Kollektion",
    "sku": "160650017",
    "price": "107,90 €",
    "image": "por/produkte/umfassungszarge-eiche.webp"
  },
  {
    "category": "Türzargen",
    "name": "Blockzarge Nussbaum",
    "unit": "Stk.",
    "brand": "PORTER Kollektion",
    "sku": "160650018",
    "price": "116,90 €",
    "image": "por/produkte/blockzarge-nussbaum.webp"
  },
  {
    "category": "Wände",
    "name": "Furnierpaneel Eiche Weiß",
    "unit": "m²",
    "brand": "PORTER Kollektion",
    "sku": "160650019",
    "price": "125,90 €",
    "image": "por/produkte/furnierpaneel-eiche-weiss.webp"
  }
];
