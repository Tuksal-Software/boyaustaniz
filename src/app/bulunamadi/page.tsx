import { notFound } from "next/navigation";

/**
 * Proxy, var olmayan ilçe/mahalle/hizmet adreslerini buraya yönlendirir.
 * Build sırasında notFound() çalıştığı için yanıt gerçek bir 404 olarak sunulur.
 */
export default function Page() {
  notFound();
}
