import { Button, Result } from "@/components/Antd";

export default function NotFound() {
  return (
    <Result
      status="404"
      title="Halaman tidak ditemukan"
      subTitle="Halaman yang Anda cari tidak tersedia."
      extra={
        <Button type="primary" href="/">
          Kembali ke beranda C.METRIS
        </Button>
      }
    />
  );
}
