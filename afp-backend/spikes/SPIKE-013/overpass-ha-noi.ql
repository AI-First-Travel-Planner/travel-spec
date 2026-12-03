// Nội thành Hà Nội: khung 20.99,105.78 – 21.08,105.89. Dữ liệu OpenStreetMap, giấy phép ODbL.
[out:json][timeout:120];
(
  nwr["tourism"~"^(attraction|museum|gallery|viewpoint|zoo|theme_park)$"]["name"](20.99,105.78,21.08,105.89);
  nwr["historic"]["name"](20.99,105.78,21.08,105.89);
  nwr["amenity"="place_of_worship"]["wikidata"]["name"](20.99,105.78,21.08,105.89);
  nwr["amenity"~"^(restaurant|cafe|fast_food)$"]["name"](20.99,105.78,21.08,105.89);
  nwr["tourism"~"^(hotel|hostel|guest_house|apartment)$"]["name"](20.99,105.78,21.08,105.89);
);
out tags center;
