export type PricingReference = {
  item: string;
  specification: string;
  priceRange: string;
  includes: string;
};

// TODO(bisnis): Konfirmasi harga dengan pemilik sebelum rilis.
export const pricingReferences: PricingReference[] = [
  {
    item: "Kitchen set 3 m",
    specification: "Kabinet atas & bawah, finishing HPL premium",
    priceRange: "Rp 18–24 juta",
    includes: "Desain 3D & instalasi",
  },
];
